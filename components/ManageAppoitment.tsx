"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import TimePicker from "@/components/TimePicker"
import LoadingSkeleton from "@/components/LoadingSkeleton"
import type { Info, Service } from "@/types"

type Status = "pending" | "approved" | "rejected" | "cancelled"
type BusySlot = { date: string; time: string; totalDuration?: number }

type ManagedAppointment = {
  name: string
  status: Status
  date: string
  time: string
  services: Service[]
  totalPrice: number
  totalDuration: number
  canModify: boolean
}

const AVAILABILITY_URL = "/api/appointments/availability"

const STATUS_UI: Record<
  Status,
  { title: string; text: string; label: string; badge: string }
> = {
  pending: {
    title: "Zahtev je poslat",
    text: "Uskoro ćete dobiti email o statusu termina. Termin mora biti potvrđen od strane vlasnika.",
    label: "Na čekanju",
    badge: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200",
  },
  approved: {
    title: "Termin je potvrđen",
    text: "Radujemo se vašem dolasku.",
    label: "Potvrđen",
    badge: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
  },
  rejected: {
    title: "Termin nije odobren",
    text: "Vaš zahtev nije mogao biti prihvaćen. Možete izabrati drugi termin.",
    label: "Nije odobren",
    badge: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
  },
  cancelled: {
    title: "Termin je otkazan",
    text: "Ovaj termin je otkazan. Možete zakazati novi.",
    label: "Otkazan",
    badge: "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
  },
}

// podne, da pomeranje vremenske zone nikad ne promeni dan
const formatDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("sr-Latn-RS", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

const formatPrice = (n: number) =>
  `${n.toLocaleString("sr-RS", { maximumFractionDigits: 2 })} RSD`

export default function ManageAppointment({ token }: { token: string }) {
  const api = `/api/appointments/manage/${token}`

  const [appointment, setAppointment] = useState<ManagedAppointment | null>(null)
  const [state, setState] = useState<"loading" | "ready" | "invalid" | "error">(
    "loading"
  )

  const [mode, setMode] = useState<"view" | "edit" | "confirmCancel">("view")
  const [working, setWorking] = useState(false)

  // podaci za izmenu (učitavaju se tek kad klijent klikne "Promeni termin")
  const [info, setInfo] = useState<Info | null>(null)
  const [busy, setBusy] = useState<BusySlot[]>([])
  const [pickerKey, setPickerKey] = useState(0)
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")

  const load = useCallback(async () => {
    try {
      const res = await fetch(api, { cache: "no-store" })
      if (res.status === 404) return setState("invalid")
      if (!res.ok) throw new Error()

      setAppointment(await res.json())
      setState("ready")
    } catch {
      setState("error")
    }
  }, [api])

  useEffect(() => {
    load()
  }, [load])

  const fetchBusy = async () => {
    const res = await fetch(AVAILABILITY_URL)
    if (!res.ok) throw new Error()
    setBusy(await res.json())
  }

  const startEdit = async () => {
    if (!appointment) return

    try {
      setWorking(true)

      const infoRes = await fetch("/api/info")
      if (!infoRes.ok) throw new Error()

      setInfo(await infoRes.json())
      await fetchBusy()

      setDate(appointment.date)
      setTime(appointment.time)
      setMode("edit")
    } catch {
      toast.error("Greška pri učitavanju kalendara")
    } finally {
      setWorking(false)
    }
  }

  const saveChanges = async () => {
    if (!appointment || working) return

    try {
      setWorking(true)

      const res = await fetch(api, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          time,
          services: appointment.services.map((s) => s._id),
        }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        toast.error(data.error ?? "Greška")

        if (res.status === 409) {
          // neko je u međuvremenu zauzeo termin
          setTime("")
          setPickerKey((k) => k + 1)
          await fetchBusy().catch(() => {})
        } else if (res.status === 403) {
          // izmena više nije dozvoljena
          setMode("view")
          await load()
        }
        return
      }

      toast.success("Izmena je poslata. Termin ponovo čeka potvrdu salona.")
      setMode("view")
      await load()
    } catch {
      toast.error("Greška")
    } finally {
      setWorking(false)
    }
  }

  const cancelAppointment = async () => {
    if (working) return

    try {
      setWorking(true)

      const res = await fetch(api, { method: "DELETE" })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        toast.error(data.error ?? "Greška pri otkazivanju")
      } else {
        toast.success("Termin je otkazan")
      }

      setMode("view")
      await load()
    } catch {
      toast.error("Greška pri otkazivanju")
    } finally {
      setWorking(false)
    }
  }

  // ---------- stanja stranice ----------

  if (state === "loading") return <LoadingSkeleton />

  if (state === "invalid") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <Card className="max-w-md w-full">
          <CardContent className="text-center space-y-4">
            <h2 className="text-xl font-semibold">Link nije važeći</h2>
            <p className="text-sm text-muted-foreground">
              Link je pogrešan ili je istekao. Proverite poruku koju ste dobili
              na email ili nas kontaktirajte.
            </p>
            <Button asChild variant="outline">
              <Link href="/">Početna</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (state === "error" || !appointment) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <Card className="max-w-md w-full">
          <CardContent className="text-center space-y-4">
            <h2 className="text-xl font-semibold">Došlo je do greške</h2>
            <Button
              onClick={() => {
                setState("loading")
                load()
              }}
            >
              Pokušaj ponovo
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ---------- izmena termina ----------

  if (mode === "edit" && info) {
    // klijentov sopstveni termin ne sme da blokira izbor novog vremena
    const otherSlots = busy.filter(
      (b) => !(b.date === appointment.date && b.time === appointment.time)
    )
    const unchanged = date === appointment.date && time === appointment.time

    return (
      <div className="max-w-xl mx-auto p-6 space-y-4">
        <Card>
          <CardContent className="p-4 space-y-4">
            <h2 className="font-semibold text-lg">Promeni termin</h2>

            <TimePicker
              key={pickerKey}
              selectedServices={appointment.services}
              info={info}
              appointments={otherSlots}
              onSelect={(d, t) => {
                setDate(d)
                setTime(t)
              }}
            />

            <p className="text-sm">
              {date && time
                ? `Izabrano: ${date} u ${time}`
                : "Niste izabrali termin"}
            </p>

            <p className="text-xs text-muted-foreground">
              Posle izmene termin ponovo čeka potvrdu salona.
            </p>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3">
          <Button
            onClick={saveChanges}
            disabled={working || !date || !time || unchanged}
            className="w-full text-black dark:text-white"
          >
            {working ? "Čuvanje..." : "Sačuvaj izmene"}
          </Button>

          <Button
            variant="outline"
            className="w-full"
            disabled={working}
            onClick={() => setMode("view")}
          >
            Nazad
          </Button>
        </div>
      </div>
    )
  }

  // ---------- pregled termina ----------

  const ui = STATUS_UI[appointment.status]
  const isActive =
    appointment.status === "pending" || appointment.status === "approved"

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg space-y-4">
        <Card className="rounded-2xl shadow-md">
          <CardContent className="text-center space-y-3">
            {appointment.status === "pending" && (
              <div className="flex justify-center">
                <Image src="/pending.gif" alt="" width={200} height={200} />
              </div>
            )}

            <h2 className="text-xl sm:text-2xl font-semibold">{ui.title}</h2>

            <p className="text-sm sm:text-base text-muted-foreground">
              {ui.text}
            </p>

            <div className={`inline-block text-sm px-3 py-1 rounded-full ${ui.badge}`}>
              Status: {ui.label}
            </div>

            <div className="border-t pt-4 text-sm space-y-2 text-left">
              <p>
                <span className="font-medium">Datum:</span>{" "}
                {formatDate(appointment.date)}
              </p>
              <p>
                <span className="font-medium">Vreme:</span> {appointment.time}
              </p>
              <p>
                <span className="font-medium">Usluge:</span>{" "}
                {appointment.services.map((s) => s.name).join(", ")}
              </p>
              <p>
                <span className="font-medium">Ukupno:</span>{" "}
                {formatPrice(appointment.totalPrice)}
              </p>
            </div>
          </CardContent>
        </Card>

        {mode === "confirmCancel" ? (
          <div className="space-y-3">
            <p className="text-sm text-center">
              Da li ste sigurni da želite da otkažete termin?
            </p>
            <Button
              variant="destructive"
              className="w-full"
              disabled={working}
              onClick={cancelAppointment}
            >
              {working ? "Otkazivanje..." : "Da, otkaži termin"}
            </Button>
            <Button
              variant="outline"
              className="w-full"
              disabled={working}
              onClick={() => setMode("view")}
            >
              Ne, zadrži termin
            </Button>
          </div>
        ) : appointment.canModify ? (
          <div className="flex flex-col gap-3">
            <Button
              variant="outline"
              className="w-full"
              disabled={working}
              onClick={startEdit}
            >
              {working ? "Učitavanje..." : "Promeni termin"}
            </Button>
            <Button
              variant="destructive"
              className="w-full"
              onClick={() => setMode("confirmCancel")}
            >
              Otkaži termin
            </Button>
          </div>
        ) : isActive ? (
          <p className="text-sm text-center text-muted-foreground">
            Izmena i otkazivanje više nisu mogući putem sajta. Za pomoć nas
            kontaktirajte.
          </p>
        ) : (
          <Button asChild className="w-full text-black dark:text-white">
            <Link href="/services">Zakaži novi termin</Link>
          </Button>
        )}
      </div>
    </div>
  )
}