import mongoose from "mongoose"
import Appointment from "@/models/Appointment"
import Service from "@/models/Service"
import Info from "@/models/Info"
import { parseSlot, toDate } from "@/lib/time"

// Najkasnije koliko sati pre termina klijent sme sam da ga otkaže.
// 0 = sve do početka termina, 24 = najkasnije dan ranije.
export const CANCEL_MIN_HOURS_BEFORE = 0
export const ACTIVE_STATUSES = ["pending", "approved"]

const SLOT_STEP = 15 // minuta, isto kao u TimePicker-u
const MAX_DAYS_AHEAD = 91 // 13 nedelja

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/
const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

// 0 = nedelja ... 6 = subota, isto kao getDay() u TimePicker-u (ne zavisi od vremenske zone)
const dayOfWeek = (date: string) => {
  const [y, m, d] = date.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

type WorkingHours = Record<string, { start?: string; end?: string } | null>

async function isWithinWorkingHours(
  date: string,
  time: string,
  durationMin: number
) {
  const info = await Info.findOne().lean<{ workingHours?: WorkingHours }>()
  const wh = info?.workingHours?.[String(dayOfWeek(date))]

  // nema podataka ili neispravno = salon ne radi (bezbednije je odbiti)
  if (!wh?.start || !wh?.end || !HHMM.test(wh.start) || !HHMM.test(wh.end)) {
    return false
  }

  const open = toMin(wh.start)
  const close = toMin(wh.end)
  const start = toMin(time)

  return (
    start >= open &&
    start + durationMin <= close &&
    (start - open) % SLOT_STEP === 0
  )
}

export async function priceServices(raw: unknown) {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 10) return null

  const ids = [...new Set(raw.map(String))]
  if (!ids.every((id) => mongoose.isValidObjectId(id))) return null

  const found = await Service.find({ _id: { $in: ids } })
  if (found.length !== ids.length) return null

  const sum = found.reduce((acc, s) => {
    const price =
      s.discount && s.discount > 0 ? s.price * (1 - s.discount / 100) : s.price
    return acc + price
  }, 0)

  return {
    ids: found.map((s) => s._id),
    totalPrice: Math.round(sum * 100) / 100,
    totalDuration: found.reduce((acc, s) => acc + (s.duration || 0), 0),
  }
}

type ConflictOpts = { excludeId?: unknown; beforeId?: unknown }

// Samo pending/approved zauzimaju termin.
// beforeId: računaju se samo termini kreirani PRE ovog (rešava race condition).
export async function hasConflict(
  date: string,
  start: Date,
  end: Date,
  { excludeId, beforeId }: ConflictOpts = {}
) {
  const filter: Record<string, unknown> = {
    date,
    status: { $in: ACTIVE_STATUSES },
  }
  const idFilter: Record<string, unknown> = {}
  if (excludeId) idFilter.$ne = excludeId
  if (beforeId) idFilter.$lt = beforeId
  if (Object.keys(idFilter).length) filter._id = idFilter

  const others = await Appointment.find(filter).select("time totalDuration")

  return others.some((a) => {
    const s = toDate(date, a.time)
    const e = new Date(s.getTime() + (a.totalDuration || 30) * 60000)
    return start < e && end > s
  })
}

// Zajednička validacija termina (datum, vreme, usluge, preklapanje)
// asAdmin: vlasnik sme izuzetke (van radnog vremena, daleko u budućnosti)
export async function validateChange(
  body: unknown,
  excludeId?: unknown,
  opts: { asAdmin?: boolean } = {}
) {
  const b = (body ?? {}) as Record<string, unknown>

  const start = parseSlot(b.date, b.time)
  if (!start) {
    return { error: "Neispravan datum ili vreme", status: 400 as const }
  }
  if (start.getTime() < Date.now()) {
    return { error: "Termin ne može biti u prošlosti", status: 400 as const }
  }

  const priced = await priceServices(b.services)
  if (!priced) {
    return { error: "Neispravne usluge", status: 400 as const }
  }

  const end = new Date(start.getTime() + priced.totalDuration * 60000)
  const date = b.date as string
  const time = b.time as string

  if (!opts.asAdmin) {
    if (start.getTime() - Date.now() > MAX_DAYS_AHEAD * 86_400_000) {
      return {
        error: "Termin je predaleko u budućnosti",
        status: 400 as const,
      }
    }

    if (!(await isWithinWorkingHours(date, time, priced.totalDuration))) {
      return { error: "Termin je van radnog vremena", status: 400 as const }
    }
  }

  if (await hasConflict(date, start, end, { excludeId })) {
    return { error: "Termin zauzet", status: 409 as const }
  }

  return { date, time, start, end, priced }
}