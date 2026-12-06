// Javni endpoint za kalendar: samo zauzeti intervali, bez ikakvih ličnih podataka.
//   /availability              -> svi zauzeti termini od danas nadalje
//   /availability?date=GGGG-MM-DD -> zauzeti termini za taj dan
import { NextResponse } from "next/server"
import Appointment from "@/models/Appointment"
import { connectDB } from "@/lib/db"
import { isDateString, TZ } from "@/lib/time"
import { ACTIVE_STATUSES } from "@/lib/appointmentRules"
import { rateLimit } from "@/lib/rateLimit"

// "2026-12-05" po beogradskom vremenu
const todayInBelgrade = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date())

export async function GET(req: Request) {
  const limited = await rateLimit(req, "availability")
  if (limited) return limited

  const date = new URL(req.url).searchParams.get("date")

  if (date !== null && !isDateString(date)) {
    return NextResponse.json({ error: "Neispravan datum" }, { status: 400 })
  }

  try {
    await connectDB()

    const items = await Appointment.find({
      date: date ?? { $gte: todayInBelgrade() },
      status: { $in: ACTIVE_STATUSES },
    }).select("date time totalDuration -_id")

    return NextResponse.json(
      items.map((a) => ({
        date: a.date,
        time: a.time,
        totalDuration: a.totalDuration || 30,
      })),
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("AVAILABILITY ERROR:", error)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}