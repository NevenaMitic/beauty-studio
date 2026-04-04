"use client"

import { useState } from "react"
import { Service, Appointment, Info } from "@/types"

type Props = {
  onSelect: (date: string, time: string) => void
  selectedServices: Service[]
  appointments?: Appointment[]
  info: Info
  excludeId?: string
}

export default function TimePicker({
  onSelect,
  selectedServices,
  appointments = [],
  info,
  excludeId
}: Props) {

  const [selectedDay, setSelectedDay] = useState<number>(0)
  const [selectedTime, setSelectedTime] = useState<string>("")
  const [weekOffset, setWeekOffset] = useState<number>(0)

  const today = new Date()
  const MAX_WEEKS = 12

  //  ukupno trajanje izabranih usluga
  const totalDuration = selectedServices.reduce(
    (sum, s) => sum + s.duration,
    0
  )

  // baza
  const baseDate = new Date()
  baseDate.setDate(today.getDate() + weekOffset * 7)

  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(baseDate)
    d.setDate(baseDate.getDate() + i)

    return {
      label: d
        .toLocaleDateString("sr-Latn-RS", { weekday: "short" })
        .toUpperCase(),
      date: d.getDate(),
      fullDate: d.toISOString().split("T")[0],
      dayIndex: d.getDay(),
    }
  })

  // GENERATE SLOTS
  const generateSlots = (date: string, dayIndex: number) => {
    const wh = info.workingHours[dayIndex]

    if (!wh) return []

    const slots: string[] = []

    const [startH, startM] = wh.start.split(":").map(Number)
    const [endH, endM] = wh.end.split(":").map(Number)

    let current = new Date(date)
    current.setHours(startH, startM, 0, 0)

    const end = new Date(date)
    end.setHours(endH, endM, 0, 0)

    while (current < end) {
      slots.push(current.toTimeString().slice(0, 5))
      current = new Date(current.getTime() + 15 * 60000)
    }

    return slots
  }

  // CHECK AVAILABILITY
  const isSlotAvailable = (date: string, time: string, dayIndex: number) => {
    const start = new Date(`${date}T${time}`)
    const end = new Date(start.getTime() + totalDuration * 60000)

    const wh = info.workingHours[dayIndex]
    if (!wh) return false

    const [endH, endM] = wh.end.split(":").map(Number)
    const workEnd = new Date(date)
    workEnd.setHours(endH, endM, 0, 0)

    //  izlazi iz radnog vremena
    if (end > workEnd) return false

    //  prošlost
    if (start < new Date()) return false

    //  overlap sa postojećim terminima
    return !appointments.some((a) => {
       if (excludeId && a._id === excludeId) return false

      const aStart = new Date(`${a.date}T${a.time}`)

      const aDuration = a.services.reduce((sum, s) => {
        if (typeof s === "object") {
          return sum + s.duration
        }
        // fallback ako nije populate-ovan
        return sum + 30
      }, 0)

      const aEnd = new Date(aStart.getTime() + aDuration * 60000)

      return start < aEnd && end > aStart
    })
  }

  const selected = days[selectedDay]
  const slots = generateSlots(selected.fullDate, selected.dayIndex)

  // WEEK NAV
  const handlePrevWeek = () => {
    setWeekOffset((prev) => Math.max(prev - 1, 0))
    setSelectedDay(0)
    setSelectedTime("")
  }

  const handleNextWeek = () => {
    setWeekOffset((prev) => Math.min(prev + 1, MAX_WEEKS))
    setSelectedDay(0)
    setSelectedTime("")
  }

  return (
    <div className="space-y-4">

      {/* HEADER */}
      <div className="bg-muted rounded-xl p-4">

        <div className="flex justify-between mb-3">
          <button onClick={handlePrevWeek} disabled={weekOffset === 0}>
            {"<"}
          </button>

          <p className="font-medium capitalize">
            {baseDate.toLocaleDateString("sr-Latn-RS", {
              month: "long",
              year: "numeric",
            })}
          </p>

          <button onClick={handleNextWeek} disabled={weekOffset >= MAX_WEEKS}>
            {">"}
          </button>
        </div>

        {/* DANI */}
        <div className="flex justify-between">
          {days.map((d, i) => {
            const isActive = selectedDay === i

            return (
              <button
                key={i}
                onClick={() => {
                  setSelectedDay(i)
                  setSelectedTime("")
                }}
                className="flex flex-col items-center gap-1"
              >
                <span className="text-xs text-muted-foreground">
                  {d.label}
                </span>

                <div
                  className={`w-8 h-8 flex items-center justify-center rounded-full
                  ${isActive ? "bg-primary-foreground text-white" : ""}`}
                >
                  {d.date}
                </div>
              </button>
            )
          })}
        </div>

      </div>

      {/* SLOTOVI */}
      <div className="flex flex-wrap gap-2">

        {slots.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Neradan dan
          </p>
        )}

        {slots.map((time) => {
          const available = isSlotAvailable(
            selected.fullDate,
            time,
            selected.dayIndex
          )

          const isSelected = selectedTime === time

          return (
            <button
              key={time}
              disabled={!available}
              onClick={() => {
                if (!available) return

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

    </div>
  )
}