"use client"

import { useState } from "react"
import type { Service, Info } from "@/types"

type BusySlot = {
  _id?: string
  date: string
  time: string
  totalDuration?: number
  services?: (Service | string)[]
}

type Props = {
  onSelect: (date: string, time: string) => void
  selectedServices: Service[]
  appointments?: BusySlot[]
  info: Info
  excludeId?: string
}

const MAX_WEEKS = 12
const SLOT_STEP = 15 // minuta
const TZ = "Europe/Belgrade"

const pad = (n: number) => String(n).padStart(2, "0")

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

const toHHMM = (min: number) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`

// 330 -> "5 h 30 min", 120 -> "2 h", 45 -> "45 min"
const formatDuration = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (h && m) return `${h} h ${m} min`
  return h ? `${h} h` : `${m} min`
}

// Današnji datum i vreme u Beogradu, bez obzira na vremensku zonu browsera
function nowInBelgrade() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date())

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value)

  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    minutes: get("hour") * 60 + get("minute"),
  }
}

const durationOf = (a: BusySlot) => {
  if (a.totalDuration) return a.totalDuration
  if (a.services?.length) {
    return a.services.reduce(
      (sum, s) => sum + (typeof s === "object" ? s.duration : 30),
      0
    )
  }
  return 30
}

export default function TimePicker({
  onSelect,
  selectedServices,
  appointments = [],
  info,
  excludeId,
}: Props) {
  const now = nowInBelgrade()
  const todayStr = `${now.year}-${pad(now.month)}-${pad(now.day)}`

  // Nedelja počinje ponedeljkom: 0 = ponedeljak ... 6 = nedelja
  const todayIdx =
    (new Date(Date.UTC(now.year, now.month - 1, now.day)).getUTCDay() + 6) % 7

  const [selectedDay, setSelectedDay] = useState(todayIdx)
  const [selectedTime, setSelectedTime] = useState("")
  const [weekOffset, setWeekOffset] = useState(0)

  const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0)

  // Svi datumi se računaju u UTC-u, pa ne zavise od zone u kojoj je browser
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(
      Date.UTC(now.year, now.month - 1, now.day - todayIdx + weekOffset * 7 + i)
    )
    return {
      label: d
        .toLocaleDateString("sr-Latn-RS", { weekday: "short", timeZone: "UTC" })
        .toUpperCase(),
      date: d.getUTCDate(),
      fullDate: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
      dayIndex: d.getUTCDay(),
    }
  })

  const generateSlots = (dayIndex: number) => {
    const wh = info.workingHours[dayIndex]
    if (!wh) return []

    const slots: string[] = []
    const end = toMinutes(wh.end)
    for (let m = toMinutes(wh.start); m < end; m += SLOT_STEP) {
      slots.push(toHHMM(m))
    }
    return slots
  }

  const isSlotAvailable = (date: string, time: string, dayIndex: number) => {
    const wh = info.workingHours[dayIndex]
    if (!wh) return false

    const start = toMinutes(time)
    const end = start + totalDuration

    // izlazi iz radnog vremena
    if (end > toMinutes(wh.end)) return false

    // prošlost
    if (date < todayStr) return false
    if (date === todayStr && start <= now.minutes) return false

    // preklapanje sa postojećim terminima
    return !appointments.some((a) => {
      if (excludeId && a._id === excludeId) return false
      if (a.date !== date) return false

      const aStart = toMinutes(a.time)
      const aEnd = aStart + durationOf(a)
      return start < aEnd && end > aStart
    })
  }

  const selected = days[selectedDay]
  const slots = generateSlots(selected.dayIndex)
  const availableSlots = slots.filter((time) =>
    isSlotAvailable(selected.fullDate, time, selected.dayIndex)
  )

  // Objašnjenje klijentu: koliko traju usluge i do kada termin može da počne
  const workingDay = info.workingHours[selected.dayIndex]
  let hint = ""

  if (workingDay && totalDuration > 0) {
    const duration = formatDuration(totalDuration)
    const dayLength = toMinutes(workingDay.end) - toMinutes(workingDay.start)
    const lastFree = availableSlots[availableSlots.length - 1]

    if (totalDuration > dayLength) {
      hint = `Izabrane usluge traju ${duration} i ne mogu da se završe u jednom radnom danu.`
    } else if (!lastFree) {
      hint = `Trajanje: ${duration}. Za ovaj dan nema slobodnog termina te dužine, izaberite drugi dan.`
    } else {
      hint = `Trajanje: ${duration}. Poslednji slobodan početak za ovaj dan je ${lastFree}.`
    }
  }

  // Kad se promeni dan ili nedelja, izbor se poništava i u formi
  const clearSelection = () => {
    setSelectedTime("")
    onSelect("", "")
  }

  // Tekuća nedelja počinje od današnjeg dana, ostale od ponedeljka
  const goToWeek = (offset: number) => {
    const next = Math.min(Math.max(offset, 0), MAX_WEEKS)
    setWeekOffset(next)
    setSelectedDay(next === 0 ? todayIdx : 0)
    clearSelection()
  }

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <div className="bg-muted rounded-xl p-4">
        <div className="flex justify-between mb-3">
          <button
            type="button"
            aria-label="Prethodna nedelja"
            onClick={() => goToWeek(weekOffset - 1)}
            disabled={weekOffset === 0}
          >
            {"<"}
          </button>

          <p className="font-medium capitalize">
            {new Date(`${selected.fullDate}T12:00:00Z`).toLocaleDateString(
              "sr-Latn-RS",
              { month: "long", year: "numeric", timeZone: "UTC" }
            )}
          </p>

          <button
            type="button"
            aria-label="Sledeća nedelja"
            onClick={() => goToWeek(weekOffset + 1)}
            disabled={weekOffset >= MAX_WEEKS}
          >
            {">"}
          </button>
        </div>

        {/* DANI */}
        <div className="flex justify-between">
          {days.map((d, i) => (
            <button
              key={d.fullDate}
              type="button"
              aria-pressed={selectedDay === i}
              disabled={d.fullDate < todayStr}
              onClick={() => {
                setSelectedDay(i)
                clearSelection()
              }}
              className={`flex flex-col items-center gap-1 ${
                d.fullDate < todayStr ? "opacity-40 cursor-not-allowed" : ""
              }`}
            >
              <span className="text-xs text-muted-foreground">{d.label}</span>

              <div
                className={`w-8 h-8 flex items-center justify-center rounded-full
                ${selectedDay === i ? "bg-primary-foreground text-white" : ""}`}
              >
                {d.date}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* SLOTOVI */}
      <div className="flex flex-wrap gap-2">
        {slots.length === 0 && (
          <p className="text-sm text-muted-foreground">Neradan dan</p>
        )}

        {slots.map((time) => {
          const available = availableSlots.includes(time)
          const isSelected = selectedTime === time

          return (
            <button
              key={time}
              type="button"
              disabled={!available}
              onClick={() => {
                setSelectedTime(time)
                onSelect(selected.fullDate, time)
              }}
              className={`
                border px-4 py-2 rounded-md text-sm
                ${isSelected ? "bg-primary-foreground text-white hover:bg-primary" : ""}
                ${!available ? "opacity-40 cursor-not-allowed" : "hover:bg-muted"}
              `}
            >
              {time}
            </button>
          )
        })}
      </div>

      {/* OBJAŠNJENJE */}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}