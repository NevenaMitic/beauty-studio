//klijent preko tajnog linka menja ili otkazuje termin
import { NextResponse } from "next/server"

import Appointment from "@/models/Appointment"
import { connectDB } from "@/lib/db"
import { hashToken } from "@/lib/appointmentToken"
import { MIN_HOURS_BEFORE, validateChange } from "@/lib/appointmentRules"
import { toDate } from "@/lib/time"
import { sendMailSafe, escapeHtml, ownerEmail } from "@/lib/email/mailer"
import { rateLimit } from "@/lib/rateLimit"

type Ctx = { params: Promise<{ token: string }> }

const DAY_MS = 86_400_000
const notFound = () =>
  NextResponse.json(
    { error: "Link nije važeći ili je istekao" },
    { status: 404 }
  )

async function findByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null
  return Appointment.findOne({
    manageTokenHash: hashToken(token),
    manageTokenExpiresAt: { $gt: new Date() },
  })
}

// null = klijent sme da menja/otkaže, inače poruka zašto ne sme
function modifyError(a: { status: string; date: string; time: string }) {
  if (!["pending", "approved"].includes(a.status)) {
    return "Ovaj termin više nije moguće menjati."
  }
  const msLeft = toDate(a.date, a.time).getTime() - Date.now()
  if (msLeft < MIN_HOURS_BEFORE * 3_600_000) {
    return `Izmena i otkazivanje nisu mogući manje od ${MIN_HOURS_BEFORE}h pre termina. Pozovite salon.`
  }
  return null
}

export async function GET(req: Request, { params }: Ctx) {
  const limited = await rateLimit(req, "manage")
  if (limited) return limited

  try {
    await connectDB()
    const { token } = await params

    const doc = await findByToken(token)
    if (!doc) return notFound()
    await doc.populate("services")

    return NextResponse.json(
      {
        name: doc.name,
        status: doc.status,
        date: doc.date,
        time: doc.time,
        services: doc.services,
        totalPrice: doc.totalPrice,
        totalDuration: doc.totalDuration,
        canModify: modifyError(doc) === null,
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (err) {
    console.error("MANAGE GET ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}

// Izmena: termin se vraća na "pending" i vlasnik ga ponovo odobrava
export async function PATCH(req: Request, { params }: Ctx) {
  const limited = await rateLimit(req, "manage")
  if (limited) return limited

  try {
    await connectDB()
    const { token } = await params

    const doc = await findByToken(token)
    if (!doc) return notFound()

    const blocked = modifyError(doc)
    if (blocked) return NextResponse.json({ error: blocked }, { status: 403 })

    const change = await validateChange(await req.json(), doc._id)
    if ("error" in change) {
      return NextResponse.json({ error: change.error }, { status: change.status })
    }

    const oldWhen = `${doc.date} ${doc.time}`

    await Appointment.updateOne(
      { _id: doc._id },
      {
        date: change.date,
        time: change.time,
        services: change.priced.ids,
        totalDuration: change.priced.totalDuration,
        totalPrice: change.priced.totalPrice,
        status: "pending",
        manageTokenExpiresAt: new Date(change.end.getTime() + DAY_MS),
      }
    )

    await sendMailSafe({
      to: ownerEmail(),
      subject: "Klijent je zatražio izmenu termina",
      html: `<p>${escapeHtml(doc.name)} (${escapeHtml(doc.phone)}) je zatražio izmenu termina.</p>
             <p>Staro: ${escapeHtml(oldWhen)}<br/>Novo: ${escapeHtml(change.date)} ${escapeHtml(change.time)}</p>
             <p>Termin je ponovo na čekanju i čeka vašu potvrdu.</p>`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("MANAGE PATCH ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}

// Otkazivanje: termin se NE briše, samo dobija status "cancelled"
export async function DELETE(req: Request, { params }: Ctx) {
  const limited = await rateLimit(req, "manage")
  if (limited) return limited

  try {
    await connectDB()
    const { token } = await params

    const doc = await findByToken(token)
    if (!doc) return notFound()

    const blocked = modifyError(doc)
    if (blocked) return NextResponse.json({ error: blocked }, { status: 403 })

    await Appointment.updateOne(
      { _id: doc._id },
      { status: "cancelled", cancelledBy: "client" }
    )

    await sendMailSafe({
      to: ownerEmail(),
      subject: "Klijent je otkazao termin",
      html: `<p>${escapeHtml(doc.name)} (${escapeHtml(doc.phone)}) je otkazao termin ${escapeHtml(doc.date)} u ${escapeHtml(doc.time)}.</p>`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("MANAGE DELETE ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}