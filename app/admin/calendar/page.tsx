"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { Appointment } from "@/types"

import { Card, CardContent } from "@/components/ui/card"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Mail, Phone } from "lucide-react"

const days = ["Pon", "Uto", "Sre", "Čet", "Pet", "Sub", "Ned"]

export default function CalendarPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [currentDate, setCurrentDate] = useState(new Date())

  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    const res = await axios.get("/api/appointments")
    setAppointments(res.data)
  }

  const updateStatus = async (id: string, status: string) => {
    await axios.patch("/api/appointments", { id, status })
    fetchAppointments()
  }

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDay = new Date(year, month, 1)
  const startDay = (firstDay.getDay() + 6) % 7

  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-500"
      case "rejected":
        return "bg-red-500"
      case "cancelled":
        return "bg-gray-400"
      default:
        return "bg-yellow-500"
    }
  }

  const getServiceNames = (services: (string | any)[]) => {
    const names = services
      .map((s) => (typeof s === "string" ? "" : s.name))
      .filter(Boolean)

    if (names.length <= 2) return names.join(", ")
    return `${names.slice(0, 2).join(", ")} +${names.length - 2}`
  }

  const getAppointmentsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`

    return appointments.filter((a) => a.date === dateStr)
  }

  const handleDayClick = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    setSelectedDay(dateStr)
    setOpen(true)
  }

  const selectedAppointments = selectedDay
    ? appointments.filter((a) => a.date === selectedDay)
    : []

  return (
    <div className="p-2 md:p-4 space-y-6">

      {/* HEADER */}
      <h1 className="text-xl md:text-2xl font-bold">
        Kalendar ({month + 1}/{year})
      </h1>
      <Separator />

      {/* Dani */}
      <div className="grid grid-cols-7 text-xs md:text-sm font-medium text-muted-foreground">
        {days.map((d) => (
          <div key={d} className="text-center">
            {d}
          </div>
        ))}
      </div>

      {/* GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">

        {Array.from({ length: startDay }).map((_, i) => (
          <div key={i} />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1
          const dayAppointments = getAppointmentsForDay(day)

          return (
            <Card
              key={day}
              onClick={() => handleDayClick(day)}
              className="h-27.5 md:h-32.5 cursor-pointer hover:shadow-md transition"
            >
              <CardContent className="p-2 flex flex-col h-full">

                <div className="text-xs md:text-sm font-semibold mb-1">
                  {day}
                </div>

                <div className="flex-1 space-y-1">

                  {dayAppointments.length === 0 && (
                    <div className="text-[10px] text-muted-foreground">
                      Nema termina
                    </div>
                  )}

                  {dayAppointments.slice(0, 1).map((a) => (
                    <div
                      key={a._id}
                      className={`rounded-md px-1.5 py-1 text-[10px] md:text-xs  ${getStatusColor(a.status)}`}
                    >
                      <div className="font-medium">{a.time}</div>
                      <div className="truncate opacity-90 hidden md:block">
                        {getServiceNames(a.services)}
                      </div>
                    </div>
                  ))}

                  {dayAppointments.length > 1 && (
                    <div className="text-sm text-orange-300">
                      +{dayAppointments.length - 1} više
                    </div>
                  )}


                </div>

              </CardContent>
            </Card>
          )
        })}
      </div>

      {/*  DRAWER */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full sm:max-w-md p-2 flex flex-col h-full">
          <SheetHeader className="shrink-0">
            <SheetTitle>
              Termini ({selectedDay})
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto space-y-4 mt-2 pr-2">

            {selectedAppointments.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Nema termina za ovaj dan
              </p>
            )}

            {selectedAppointments.map((a) => (
              <Card key={a._id} className="shadow-xl mx-2">
                <CardContent className="p-2 space-y-2">

                  <div className="flex justify-between">
                    <p className="font-semibold">{a.name}</p>
                    <p className="text-sm">{a.time}</p>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    {getServiceNames(a.services)}
                  </p>

                  <div className="space-y-1">
                    <p className="text-sm flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      {a.phone}
                    </p>

                    {a.email && (
                      <p className="text-sm flex items-center gap-2 truncate text-muted-foreground">
                        <Mail className="w-4 h-4" />
                        {a.email}
                      </p>
                    )}
                  </div>
                  <Select
                    defaultValue={a.status}
                    onValueChange={(value) =>
                      updateStatus(a._id, value)
                    }
                  >
                    <SelectTrigger className="mt-4">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Na čekanju</SelectItem>
                      <SelectItem value="approved">Odobreno</SelectItem>
                      <SelectItem value="rejected">Odbijeno</SelectItem>
                      <SelectItem value="cancelled">Otkazano</SelectItem>
                    </SelectContent>
                  </Select>

                </CardContent>
              </Card>
            ))}

          </div>
        </SheetContent>
      </Sheet>

    </div>
  )
}