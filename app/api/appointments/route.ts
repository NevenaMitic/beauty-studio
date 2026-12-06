// app/api/appointments/route.ts
import { NextResponse } from "next/server"
import mongoose from "mongoose"

import Appointment from "@/models/Appointment"
import { connectDB } from "@/lib/db"
import { requireAdmin, forbidden } from "@/lib/Auth"
import { createManageToken } from "@/lib/appointmentToken"
import { validateChange, hasConflict } from "@/lib/appointmentRules"
import { appointmentEmailTemplate } from "@/lib/email/appointmentStatusEmail"
import { sendMailSafe, escapeHtml, siteUrl } from "@/lib/email/mailer"
import { rateLimit } from "@/lib/rateLimit"

const STATUSES = ["pending", "approved", "rejected", "cancelled"] as const
type Status = (typeof STATUSES)[number]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[+()\d\s-]{6,20}$/
const DAY_MS = 86_400_000

// CREATE (javno, ali strogo validirano)
export async function POST(req: Request) {
  const limited = await rateLimit(req, "booking")
  if (limited) return limited

  try {
    await connectDB()

    const body = (await req.json()) as Record<string, unknown>
    const name = String(body.name ?? "").trim()
    const phone = String(body.phone ?? "").trim()
    const email = String(body.email ?? "").trim().toLowerCase()

    if (name.length < 2 || name.length > 80 || !PHONE_RE.test(phone) || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Neispravni podaci" }, { status: 400 })
    }

    const change = await validateChange(body)
    if ("error" in change) {
      return NextResponse.json({ error: change.error }, { status: change.status })
    }

    const { token, hash } = createManageToken()

    const appointment = await Appointment.create({
      name,
      phone,
      email,
      date: change.date,
      time: change.time,
      services: change.priced.ids,
      totalDuration: change.priced.totalDuration,
      totalPrice: change.priced.totalPrice,
      status: "pending",
      manageTokenHash: hash,
      manageTokenExpiresAt: new Date(change.end.getTime() + DAY_MS),
    })

    // Ponovna provera: ako je neko u istom trenutku zauzeo slot pre nas, odustajemo
    if (
      await hasConflict(change.date, change.start, change.end, {
        beforeId: appointment._id,
      })
    ) {
      await Appointment.deleteOne({ _id: appointment._id })
      return NextResponse.json({ error: "Termin zauzet" }, { status: 409 })
    }

    const manageUrl = `${siteUrl()}/booking/manage/${token}`
    await sendMailSafe({
      to: email,
      subject: "Zahtev za termin je primljen",
      html: `
        <p>Zdravo ${escapeHtml(name)},</p>
        <p>Vaš zahtev za termin ${escapeHtml(change.date)} u ${escapeHtml(change.time)} je primljen i čeka potvrdu.</p>
        <p>Termin možete pogledati, izmeniti ili otkazati ovde (čuvajte link, nemojte ga deliti):</p>
        <p><a href="${manageUrl}">${manageUrl}</a></p>
      `,
    })

    // Token se vraća samo ovde, nikad više
    return NextResponse.json({ token }, { status: 201 })
  } catch (error) {
    console.error("POST ERROR:", error)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}

// GET ALL (samo admin)
export async function GET() {
  if (!(await requireAdmin())) return forbidden()

  try {
    await connectDB()
    const appointments = await Appointment.find()
      .populate("services")
      .sort({ date: 1, time: 1 })

    return NextResponse.json(appointments)
  } catch (error) {
    console.error("GET ERROR:", error)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}

// UPDATE STATUS (samo admin)
export async function PATCH(req: Request) {
  if (!(await requireAdmin())) return forbidden()

  try {
    await connectDB()

    const { id, status } = (await req.json()) as { id: string; status: Status }

    if (!mongoose.isValidObjectId(id) || !STATUSES.includes(status)) {
      return NextResponse.json({ error: "Neispravan zahtev" }, { status: 400 })
    }

    const existing = await Appointment.findById(id)
    if (!existing) {
      return NextResponse.json({ error: "Termin ne postoji" }, { status: 404 })
    }

    const updated = await Appointment.findByIdAndUpdate(
      id,
      { status, ...(status === "cancelled" ? { cancelledBy: "admin" } : {}) },
      { new: true }
    )

    if (updated?.email && existing.status !== status) {
      await sendMailSafe({
        to: updated.email,
        subject: "Status vašeg termina",
        html: appointmentEmailTemplate({
          name: updated.name,
          date: updated.date,
          time: updated.time,
          status,
        }),
      })
    }

    return NextResponse.json(updated)
  } catch (error) {
    console.error("PATCH ERROR:", error)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}