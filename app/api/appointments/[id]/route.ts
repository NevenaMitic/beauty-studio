// app/api/appointments/[id]/route.ts  (SAMO ADMIN)
import { NextResponse } from "next/server"
import mongoose from "mongoose"

import Appointment from "@/models/Appointment"
import { connectDB } from "@/lib/db"
import { requireAdmin, forbidden } from "@/lib/Auth"
import { validateChange } from "@/lib/appointmentRules"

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

// Admin menja datum/vreme/usluge (status ostaje kakav je bio)
export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return forbidden()

  const { id } = await params
  if (!mongoose.isValidObjectId(id)) return badId()

  try {
    await connectDB()

    const change = await validateChange(await req.json(), id, { asAdmin: true })
    if ("error" in change) {
      return NextResponse.json({ error: change.error }, { status: change.status })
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
    return NextResponse.json(updated)
  } catch (err) {
    console.error("PATCH ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}