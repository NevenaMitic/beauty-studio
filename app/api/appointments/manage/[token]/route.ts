// app/api/appointments/manage/[token]/route.ts  (klijent, preko tajnog linka)
import { NextResponse } from "next/server"

import Appointment from "@/models/Appointment"
import { connectDB } from "@/lib/db"
import { hashToken } from "@/lib/appointmentToken"
import { CANCEL_MIN_HOURS_BEFORE } from "@/lib/appointmentRules"
import { toDate } from "@/lib/time"
import {
  sendMailSafe,
  escapeHtml,
  ownerEmail,
  siteUrl,
} from "@/lib/email/mailer"
import { rateLimit } from "@/lib/rateLimit"

type Ctx = { params: Promise<{ token: string }> }

type Slot = { status: string; date: string; time: string }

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

const isActive = (a: Slot) => ["pending", "approved"].includes(a.status)
const msUntilStart = (a: Slot) => toDate(a.date, a.time).getTime() - Date.now()

// null = sme, inače poruka zašto ne sme
function cancelError(a: Slot) {
  if (!isActive(a)) return "Ovaj termin više nije moguće otkazati."

  if (msUntilStart(a) < CANCEL_MIN_HOURS_BEFORE * 3_600_000) {
    return CANCEL_MIN_HOURS_BEFORE > 0
      ? `Otkazivanje nije moguće manje od ${CANCEL_MIN_HOURS_BEFORE}h pre termina. Pozovite salon.`
      : "Termin je već počeo."
  }
  return null
}

function changeRequestError(a: Slot) {
  if (!isActive(a)) return "Za ovaj termin više nije moguće tražiti promenu."
  if (msUntilStart(a) < 0) return "Termin je već počeo."
  return null
}

// PREGLED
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
        canCancel: cancelError(doc) === null,
        canRequestChange: changeRequestError(doc) === null,
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (err) {
    console.error("MANAGE GET ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}

// ZAHTEV ZA PROMENU TERMINA
// Termin ostaje isti dok ga vlasnik sam ne promeni posle dogovora.
export async function POST(req: Request, { params }: Ctx) {
  const limited = await rateLimit(req, "changeRequest")
  if (limited) return limited

  try {
    await connectDB()
    const { token } = await params

    const doc = await findByToken(token)
    if (!doc) return notFound()

    const blocked = changeRequestError(doc)
    if (blocked) return NextResponse.json({ error: blocked }, { status: 403 })

    const body = await req.json().catch(() => ({}))
    const note =
      typeof body?.message === "string" ? body.message.trim().slice(0, 500) : ""

    await doc.populate("services")
    const services = doc.services
      .map((s: { name?: string }) => s.name)
      .filter(Boolean)
      .join(", ")

    const sent = await sendMailSafe({
      to: ownerEmail(),
      replyTo: doc.email, // odgovor na ovaj mejl ide direktno klijentu
      subject: `Zahtev za promenu termina: ${doc.name}`,
      html: `
        <p><b>${escapeHtml(doc.name)}</b> želi da promeni termin.</p>
        <p>
          Telefon: ${escapeHtml(doc.phone)}<br/>
          Email: ${escapeHtml(doc.email)}
        </p>
        <p>
          <b>Trenutni termin:</b> ${escapeHtml(doc.date)} u ${escapeHtml(doc.time)}<br/>
          <b>Usluge:</b> ${escapeHtml(services)}<br/>
          <b>Status:</b> ${escapeHtml(doc.status)}
        </p>
        ${
          note
            ? `<p><b>Poruka klijenta:</b><br/>${escapeHtml(note).replace(/\n/g, "<br/>")}</p>`
            : ""
        }
        <p>Možete direktno da odgovorite na ovaj mejl, odgovor ide klijentu.
        Termin menjate u <a href="${siteUrl()}/admin/appointments">admin panelu</a>.</p>
      `,
    })

    if (!sent) {
      return NextResponse.json(
        { error: "Zahtev nije poslat. Pokušajte ponovo ili pozovite salon." },
        { status: 502 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("MANAGE POST ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}

// OTKAZIVANJE: termin se NE briše, samo dobija status "cancelled"
export async function DELETE(req: Request, { params }: Ctx) {
  const limited = await rateLimit(req, "manage")
  if (limited) return limited

  try {
    await connectDB()
    const { token } = await params

    const doc = await findByToken(token)
    if (!doc) return notFound()

    const blocked = cancelError(doc)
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