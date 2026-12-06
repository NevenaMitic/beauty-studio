import { NextResponse } from "next/server"
import mongoose from "mongoose"

import Appointment from "@/models/Appointment"
import { connectDB } from "@/lib/db"
import { requireAdmin, forbidden } from "@/lib/Auth"
import { validateChange } from "@/lib/appointmentRules"
import { sendMailSafe } from "@/lib/email/mailer"
import { appointmentRescheduledEmail } from "@/lib/email/appointmentRescheduledEmail"

type Ctx = { params: Promise<{ id: string }> }

const badId = () =>
  NextResponse.json({ error: "Neispravan ID" }, { status: 400 })

export async function GET(_req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return forbidden()

  const { id } = await params
  if (!mongoose.isValidObjectId(id)) return badId()

  try {
    await connectDB()
    const appointment = await Appointment.findById(id).populate("services")
    if (!appointment) {
      return NextResponse.json({ error: "Termin ne postoji" }, { status: 404 })
    }
    return NextResponse.json(appointment)
  } catch (err) {
    console.error("GET ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return forbidden()

  const { id } = await params
  if (!mongoose.isValidObjectId(id)) return badId()

  try {
    await connectDB()
    const deleted = await Appointment.findByIdAndDelete(id)
    if (!deleted) {
      return NextResponse.json({ error: "Termin ne postoji" }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("DELETE ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}

// Admin menja datum/vreme/usluge (status ostaje kakav je bio).
// Ako se promenilo vreme, klijent dobija mejl (osim ako je notify: false).
export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return forbidden()

  const { id } = await params
  if (!mongoose.isValidObjectId(id)) return badId()

  try {
    await connectDB()

    const body = await req.json()

    const change = await validateChange(body, id, { asAdmin: true })
    if ("error" in change) {
      return NextResponse.json({ error: change.error }, { status: change.status })
    }

    const before = await Appointment.findById(id)
    if (!before) {
      return NextResponse.json({ error: "Termin ne postoji" }, { status: 404 })
    }

    const updated = await Appointment.findByIdAndUpdate(
      id,
      {
        date: change.date,
        time: change.time,
        services: change.priced.ids,
        totalDuration: change.priced.totalDuration,
        totalPrice: change.priced.totalPrice,
      },
      { new: true }
    )

    if (!updated) {
      return NextResponse.json({ error: "Termin ne postoji" }, { status: 404 })
    }

    const moved = before.date !== updated.date || before.time !== updated.time

    if (moved && body?.notify !== false && updated.email) {
      await sendMailSafe({
        to: updated.email,
        subject: "Vaš termin je pomeren",
        html: appointmentRescheduledEmail({
          name: updated.name,
          oldDate: before.date,
          oldTime: before.time,
          date: updated.date,
          time: updated.time,
        }),
      })
    }

    return NextResponse.json(updated)
  } catch (err) {
    console.error("PATCH ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}