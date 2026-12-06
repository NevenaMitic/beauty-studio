// components/admin/RescheduleSheet.tsx
"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import TimePicker from "@/components/TimePicker"
import type { Appointment, Info, Service } from "@/types"

type Props = {
  appointment: Appointment | null // null = panel je zatvoren
  appointments: Appointment[] // svi termini, da se vide zauzeti slotovi
  onClose: () => void
  onSaved: () => void
}

export default function RescheduleSheet({
  appointment,
  appointments,
  onClose,
  onSaved,
}: Props) {
  const [info, setInfo] = useState<Info | null>(null)
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [notify, setNotify] = useState(true)
  const [saving, setSaving] = useState(false)

  // radno vreme se učita kad se panel prvi put otvori
  useEffect(() => {
    if (!appointment || info) return

    let cancelled = false
    axios
      .get<Info>("/api/info")
      .then((res) => {
        if (!cancelled) setInfo(res.data)
      })
      .catch(() => toast.error("Greška pri učitavanju radnog vremena"))

    return () => {
      cancelled = true
    }
  }, [appointment, info])

  const reset = () => {
    setDate("")
    setTime("")
    setNotify(true)
  }

  const save = async () => {
    if (!appointment || !date || !time || saving) return

    try {
      setSaving(true)

      await axios.patch(`/api/appointments/${appointment._id}`, {
        date,
        time,
        // usluge ostaju iste
        services: appointment.services.map((s: string | { _id: string }) =>
          typeof s === "string" ? s : s._id
        ),
        notify,
      })

      toast.success(
        notify
          ? "Termin je pomeren, klijent je obavešten mejlom"
          : "Termin je pomeren"
      )
      reset()
      onSaved()
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.error
        : undefined
      toast.error(message ?? "Greška pri izmeni termina")
    } finally {
      setSaving(false)
    }
  }

  const services = (appointment?.services ?? []).filter(
    (s) => typeof s !== "string"
  ) as Service[]

  // samo pending i approved zauzimaju termin
  const busy = appointments.filter(
    (a) => a.status === "pending" || a.status === "approved"
  )

  const unchanged =
    !!appointment && date === appointment.date && time === appointment.time

  return (
    <Sheet
      open={!!appointment}
      onOpenChange={(open) => {
        if (!open) {
          reset()
          onClose()
        }
      }}
    >
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Izmeni termin</SheetTitle>
          <SheetDescription>
            {appointment
              ? `${appointment.name}, trenutno ${appointment.date} u ${appointment.time}`
              : ""}
          </SheetDescription>
        </SheetHeader>

        {appointment && (
          <div className="px-4 pb-6 space-y-4">
            {info ? (
              <TimePicker
                selectedServices={services}
                info={info}
                appointments={busy}
                excludeId={appointment._id}
                onSelect={(d, t) => {
                  setDate(d)
                  setTime(t)
                }}
              />
            ) : (
              <p className="text-sm text-muted-foreground">Učitavanje...</p>
            )}

            <p className="text-sm">
              {date && time
                ? `Novi termin: ${date} u ${time}`
                : "Izaberite novi termin"}
            </p>

            {appointment.email && (
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox
                  checked={notify}
                  onCheckedChange={(v) => setNotify(!!v)}
                />
                Obavesti klijenta mejlom o promeni
              </label>
            )}

            <Button
              onClick={save}
              disabled={saving || !date || !time || unchanged}
              className="w-full text-black dark:text-white"
            >
              {saving ? "Čuvanje..." : "Sačuvaj izmenu"}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}