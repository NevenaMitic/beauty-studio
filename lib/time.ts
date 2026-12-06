import { fromZonedTime } from "date-fns-tz"

export const TZ = "Europe/Belgrade"

// Ako UI šalje vreme u drugom formatu (npr. "9:00"), prilagodi TIME_RE
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export const isDateString = (v: unknown): v is string =>
  typeof v === "string" && DATE_RE.test(v)

// "2026-12-10" + "14:30" tumačeno kao vreme u Beogradu, bez obzira gde server radi
export function toDate(date: string, time: string): Date {
  return fromZonedTime(`${date}T${time}:00`, TZ)
}

export function parseSlot(date: unknown, time: unknown): Date | null {
  if (typeof date !== "string" || typeof time !== "string") return null
  if (!DATE_RE.test(date) || !TIME_RE.test(time)) return null
  const d = toDate(date, time)
  return Number.isNaN(d.getTime()) ? null : d
}