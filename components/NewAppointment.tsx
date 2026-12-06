"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import TimePicker from "@/components/TimePicker"
import LoadingSkeleton from "@/components/LoadingSkeleton"
import type { Service, Info } from "@/types"

// Zauzeti termini koje vraća /availability: samo datum, vreme i trajanje, bez ličnih podataka
type BusySlot = { date: string; time: string; totalDuration?: number }

const AVAILABILITY_URL = "/api/appointments/availability"

const formSchema = z.object({
  date: z.string().min(1, "Izaberite datum"),
  time: z.string().min(1, "Izaberite vreme"),
  name: z.string().trim().min(2, "Ime mora imati bar 2 karaktera").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[+()\d\s-]{6,20}$/, "Unesite validan telefon"),
  email: z.string().trim().email("Neispravan email"),
})

type FormValues = z.infer<typeof formSchema>

// Ovo je samo prikaz. Pravu cenu uvek računa server.
const getFinalPrice = (s: Service) =>
  s.discount && s.discount > 0 ? s.price * (1 - s.discount / 100) : s.price

const formatPrice = (n: number) =>
  `${n.toLocaleString("sr-RS", { maximumFractionDigits: 2 })} RSD`

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  return res.json()
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-red-500">{message}</p> : null
}

export default function NewAppointment({
  serviceIds,
}: {
  serviceIds: string[]
}) {
  const router = useRouter()

  const [services, setServices] = useState<Service[]>([])
  const [info, setInfo] = useState<Info | null>(null)
  const [busy, setBusy] = useState<BusySlot[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [pickerKey, setPickerKey] = useState(0)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { date: "", time: "", name: "", phone: "", email: "" },
  })

  const { errors } = form.formState
  const [date, time] = form.watch(["date", "time"])

  const refreshBusy = useCallback(async () => {
    try {
      setBusy(await getJson<BusySlot[]>(AVAILABILITY_URL))
    } catch {
      /* nije kritično, kalendar ostaje kakav je bio */
    }
  }, [])

  // Učitavanje podataka (jednom po izboru usluga)
  const idsKey = serviceIds.join(",")

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [allServices, infoData, busyData] = await Promise.all([
          getJson<Service[]>("/api/services"),
          getJson<Info>("/api/info"),
          getJson<BusySlot[]>(AVAILABILITY_URL),
        ])
        if (cancelled) return

        const wanted = idsKey ? idsKey.split(",") : []
        setServices(allServices.filter((s) => wanted.includes(s._id)))
        setInfo(infoData)
        setBusy(busyData)
      } catch {
        if (!cancelled) toast.error("Greška pri učitavanju")
      } finally {
        if (!cancelled) setLoadingData(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [idsKey])

  if (loadingData || !info) {
    return (
      <div className="p-6">
        <LoadingSkeleton />
      </div>
    )
  }

  if (services.length === 0) {
    return (
      <div className="max-w-xl mx-auto p-6 text-center space-y-4">
        <p>Niste izabrali nijednu uslugu.</p>
        <Button onClick={() => router.push("/services")}>Izaberi usluge</Button>
      </div>
    )
  }

  const total = services.reduce((sum, s) => sum + getFinalPrice(s), 0)

  const onSubmit = async (values: FormValues) => {
    if (submitting) return

    try {
      setSubmitting(true)

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          services: services.map((s) => s._id),
        }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        toast.error(data.error ?? "Greška")

        // Neko je u međuvremenu zauzeo termin: osveži kalendar i poništi izbor
        if (res.status === 409) {
          form.setValue("time", "")
          setPickerKey((k) => k + 1)
          await refreshBusy()
        }
        return
      }

      toast.success(
        "Zahtev je poslat! Link za upravljanje terminom stiže na vaš email."
      )
      router.push(`/booking/manage/${data.token}`)
    } catch (err) {
      console.error(err)
      toast.error("Server error")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 grid md:grid-cols-3 gap-6">
      {/* LEVO: izbor termina */}
      <div className="md:col-span-2 space-y-4">
        <h2 className="text-lg font-semibold">
          Koji termin Vam najviše odgovara?
        </h2>

        <Card>
          <CardContent className="p-4 space-y-4">
            <TimePicker
              key={pickerKey}
              selectedServices={services}
              info={info}
              appointments={busy}
              onSelect={(d, t) => {
                // greška se prikazuje tek kad je termin zaista izabran, ne pri promeni dana
                const validate = Boolean(d && t)
                form.setValue("date", d, { shouldValidate: validate })
                form.setValue("time", t, { shouldValidate: validate })
              }}
            />

            <p className="text-sm text-muted-foreground">
              {date && time
                ? `Izabrano: ${date} u ${time}`
                : "Niste izabrali termin"}
            </p>
            <FieldError message={errors.date?.message ?? errors.time?.message} />
          </CardContent>
        </Card>
      </div>

      {/* DESNO: usluge i podaci */}
      <div className="space-y-4">
        <Card>
          <CardHeader className="font-semibold text-lg">Vaše usluge</CardHeader>

          <CardContent className="p-2 px-3 space-y-4">
            {services.map((s) => (
              <div key={s._id} className="flex justify-between">
                <span className="text-xs">{s.name}</span>
                <span className="text-sm">{formatPrice(getFinalPrice(s))}</span>
              </div>
            ))}

            <div className="border-t pt-2 font-semibold flex justify-between">
              <span>Ukupno:</span>
              <span>{formatPrice(total)}</span>
            </div>

            <p className="my-1 text-muted-foreground text-xs">
              Napomena: Plaćanje se obavlja na licu mesta, nakon pružene usluge.
            </p>

            <Button
              type="button"
              variant="outline"
              className="w-full mt-2"
              onClick={() =>
                router.push(
                  `/services?selected=${services.map((s) => s._id).join(",")}`
                )
              }
            >
              Dodaj još usluga
            </Button>
          </CardContent>
        </Card>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="space-y-1">
                <Input
                  placeholder="Ime"
                  autoComplete="name"
                  {...form.register("name")}
                />
                <FieldError message={errors.name?.message} />
              </div>

              <div className="space-y-1">
                <Input
                  placeholder="Telefon"
                  type="tel"
                  autoComplete="tel"
                  {...form.register("phone")}
                />
                <FieldError message={errors.phone?.message} />
              </div>

              <div className="space-y-1">
                <Input
                  placeholder="Email"
                  type="email"
                  autoComplete="email"
                  {...form.register("email")}
                />
                <FieldError message={errors.email?.message} />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full text-black dark:text-white"
              >
                {submitting ? "Zakazivanje..." : "Potvrdi termin"}
              </Button>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  )
}