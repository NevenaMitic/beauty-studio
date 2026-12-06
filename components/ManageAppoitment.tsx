"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import LoadingSkeleton from "@/components/LoadingSkeleton"
import type { Service } from "@/types"

type Status = "pending" | "approved" | "rejected" | "cancelled"

type ManagedAppointment = {
  name: string
  status: Status
  date: string
  time: string
  services: Service[]
  totalPrice: number
  totalDuration: number
  canCancel: boolean
  canRequestChange: boolean
}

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

  const [mode, setMode] = useState<"view" | "requestChange" | "confirmCancel">(
    "view"
  )
  const [message, setMessage] = useState("")
  const [requestSent, setRequestSent] = useState(false)
  const [working, setWorking] = useState(false)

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

  // Zahtev za promenu: ide salonu na mejl, termin se ne menja
  const sendChangeRequest = async () => {
    if (working) return

    try {
      setWorking(true)

      const res = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        toast.error(data.error ?? "Zahtev nije poslat")
        if (res.status === 403) {
          setMode("view")
          await load()
        }
        return
      }

      toast.success("Zahtev je poslat. Salon će vas kontaktirati.")
      setRequestSent(true)
      setMessage("")
      setMode("view")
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

        {/* POTVRDA OTKAZIVANJA */}
        {mode === "confirmCancel" && (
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
        )}

        {/* ZAHTEV ZA PROMENU */}
        {mode === "requestChange" && (
          <Card>
            <CardContent className="space-y-3">
              <h3 className="font-medium">Zahtev za promenu termina</h3>
              <p className="text-sm text-muted-foreground">
                Termin se menja uz dogovor sa salonom. Javićemo vam se na email
                ili telefon. Do tada vaš termin ostaje isti.
              </p>

              <textarea
                aria-label="Poruka salonu"
                placeholder="Koji termin vam odgovara? (nije obavezno)"
                rows={4}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3 rounded-lg bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 focus:outline-none focus:border-black/30 dark:focus:border-white/30 text-sm"
              />

              <Button
                className="w-full text-black dark:text-white"
                disabled={working}
                onClick={sendChangeRequest}
              >
                {working ? "Slanje..." : "Pošalji zahtev"}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                disabled={working}
                onClick={() => setMode("view")}
              >
                Nazad
              </Button>
            </CardContent>
          </Card>
        )}

        {/* GLAVNE AKCIJE */}
        {mode === "view" &&
          (isActive ? (
            <div className="flex flex-col gap-3">
              {requestSent ? (
                <p className="text-sm text-center text-green-700 dark:text-green-300">
                  Zahtev za promenu je poslat. Salon će vas uskoro kontaktirati,
                  a termin ostaje isti dok se ne dogovorite.
                </p>
              ) : (
                appointment.canRequestChange && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setMode("requestChange")}
                  >
                    Želim da zamenim termin
                  </Button>
                )
              )}

              {appointment.canCancel && (
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => setMode("confirmCancel")}
                >
                  Otkaži termin
                </Button>
              )}

              {!appointment.canCancel && !appointment.canRequestChange && (
                <p className="text-sm text-center text-muted-foreground">
                  Za izmene i otkazivanje nas kontaktirajte.
                </p>
              )}
            </div>
          ) : (
            <Button asChild className="w-full text-black dark:text-white">
              <Link href="/services">Zakaži novi termin</Link>
            </Button>
          ))}
      </div>
    </div>
  )
}