"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Appointment } from "@/types"
import { Phone, Mail, CalendarClock } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import RescheduleSheet from "@/components/admin/RescheduleSheet"

// TYPE SAFE STATUS
type Status = Appointment["status"]

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [filter, setFilter] = useState<Status | null>(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Appointment | null>(null) // termin koji se pomera

  const fetchAppointments = async () => {
    try {
      const res = await axios.get("/api/appointments")
      setAppointments(res.data)
    } catch {
      toast.error("Greška pri učitavanju termina")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  // UPDATE
  const updateStatus = async (id: string, status: Status) => {
    setAppointments(prev =>
      prev.map(a => (a._id === id ? { ...a, status } : a))
    )

    try {
      await axios.patch("/api/appointments", { id, status })
    } catch {
      toast.error("Status nije sačuvan")
      fetchAppointments()
    }
  }

  const getStatusColor = (status: Status) => {
    switch (status) {
      case "approved":
        return "bg-green-500"
      case "rejected":
        return "bg-red-500"
      case "cancelled":
        return "bg-gray-500"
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

  // STAT
  const pending = appointments.filter(a => a.status === "pending").length
  const approved = appointments.filter(a => a.status === "approved").length
  const rejected = appointments.filter(a => a.status === "rejected").length
  const cancelled = appointments.filter(a => a.status === "cancelled").length

  const sortedAppointments = [...appointments].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time}`)
    const dateB = new Date(`${b.date}T${b.time}`)
    return dateB.getTime() - dateA.getTime() // najnoviji prvi
  })

  const filteredAppointments = sortedAppointments.filter(a =>
    filter ? a.status === filter : true
  )

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1
          className="text-xl md:text-2xl font-bold cursor-pointer"
          onClick={() => setFilter(null)}
        >
          Svi termini
        </h1>

        {filter && (
          <button
            onClick={() => setFilter(null)}
            className="text-xs text-muted-foreground hover:underline"
          >
            Ukloni filter
          </button>
        )}
      </div>

      <Separator />

      {/* STAT */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-4">

        <Card
          onClick={() => setFilter("pending")}
          className={`cursor-pointer shadow-xl ${filter === "pending" ? "border border-orange-500" : ""}`}
        >
          <CardContent className="p-3 text-center">
            <p className="text-xs text-muted-foreground">Na čekanju</p>
            <p className="text-xl font-bold text-orange-500">{pending}</p>
          </CardContent>
        </Card>

        <Card
          onClick={() => setFilter("approved")}
          className={`cursor-pointer shadow-xl ${filter === "approved" ? "border border-green-500" : ""}`}
        >
          <CardContent className="p-3 text-center">
            <p className="text-xs text-muted-foreground">Odobreno</p>
            <p className="text-xl font-bold text-green-500">{approved}</p>
          </CardContent>
        </Card>

        <Card
          onClick={() => setFilter("rejected")}
          className={`cursor-pointer shadow-xl ${filter === "rejected" ? "border border-red-500" : ""}`}
        >
          <CardContent className="p-3 text-center">
            <p className="text-xs text-muted-foreground">Odbijeno</p>
            <p className="text-xl font-bold text-red-500">{rejected}</p>
          </CardContent>
        </Card>

        <Card
          onClick={() => setFilter("cancelled")}
          className={`cursor-pointer shadow-xl ${filter === "cancelled" ? "border border-gray-500" : ""}`}
        >
          <CardContent className="p-3 text-center">
            <p className="text-xs text-muted-foreground">Otkazano</p>
            <p className="text-xl font-bold text-gray-500">{cancelled}</p>
          </CardContent>
        </Card>

      </div>

      {/* LISTA */}
      <div className="grid gap-4">

        {loading &&
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))
        }

        {!loading && filteredAppointments.length === 0 && (
          <p className="text-center text-muted-foreground text-sm">
            Nema termina
          </p>
        )}

        {filteredAppointments.map((a) => (
          <Card key={a._id} className="rounded-2xl shadow-xl">
            <CardContent className="p-4 space-y-4">

              <div className="flex justify-between">
                <div>
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {a.date} • {a.time}
                  </p>
                </div>

                <Badge className={`${getStatusColor(a.status)} text-white`}>
                  {a.status}
                </Badge>
              </div>

              <p className="text-sm text-muted-foreground">
                {getServiceNames(a.services)}
              </p>

              <div>
                <p className="text-sm flex gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  {a.phone}
                </p>

                {a.email && (
                  <p className="text-sm flex gap-2 text-muted-foreground">
                    <Mail className="w-4 h-4" />
                    {a.email}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={a.status}
                  onValueChange={(value) =>
                    updateStatus(a._id, value as Status)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="pending">Na čekanju</SelectItem>
                    <SelectItem value="approved">Odobreno</SelectItem>
                    <SelectItem value="rejected">Odbijeno</SelectItem>
                    <SelectItem value="cancelled">Otkazano</SelectItem>
                  </SelectContent>
                </Select>

                {/* Pomeranje ima smisla samo za aktivne termine */}
                {(a.status === "pending" || a.status === "approved") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelected(a)}
                  >
                    <CalendarClock className="w-4 h-4" />
                    Izmeni termin
                  </Button>
                )}
              </div>

              <span className="block text-xs text-gray-400">
                Kreirano: {new Date(a.createdAt).toLocaleString("sr-RS")}
              </span>
            </CardContent>
          </Card>
        ))}

      </div>

      <RescheduleSheet
        appointment={selected}
        appointments={appointments}
        onClose={() => setSelected(null)}
        onSaved={() => {
          setSelected(null)
          fetchAppointments()
        }}
      />
    </div>
  )
}