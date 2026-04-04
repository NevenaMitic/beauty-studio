"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import TimePicker from "@/components/TimePicker"

import { Service, Info, Appointment } from "@/types"
import { toast } from "sonner"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import LoadingSkeleton from "./LoadingSkeleton"

// SCHEMA
const formSchema = z.object({
  date: z.string().min(1, "Izaberite datum"),
  time: z.string().min(1, "Izaberite vreme"),
  name: z.string().min(2, "Ime mora imati bar 2 karaktera"),
  phone: z.string().min(6, "Unesite validan telefon"),
  email: z.string().email("Neispravan email")
})

export default function NewAppointment({
  serviceIds
}: {
  serviceIds: string[]
}) {
  const router = useRouter()

  const [services, setServices] = useState<Service[]>([])
  const [info, setInfo] = useState<Info | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])

  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: "",
      time: "",
      name: "",
      phone: "",
      email: ""
    }
  })

  // FETCH
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servicesRes, infoRes, appointmentsRes] = await Promise.all([
          fetch("/api/services"),
          fetch("/api/info"),
          fetch("/api/appointments")
        ])

        const servicesData = await servicesRes.json()
        const infoData = await infoRes.json()
        const appointmentsData = await appointmentsRes.json()

        const filtered = servicesData.filter((s: Service) =>
          serviceIds.includes(s._id)
        )

        setServices(filtered)
        setInfo(infoData)
        setAppointments(appointmentsData)

      } catch {
        toast.error("Greška pri učitavanju")
      } finally {
        setLoadingData(false)
      }
    }

    fetchData()
  }, [serviceIds])

  if (loadingData || !info) {
    return <div className="p-6"><LoadingSkeleton/> </div>
  }

  // cena
  const total = services.reduce((sum, s) => {
    const finalPrice =
      s.discount && s.discount > 0
        ? s.price * (1 - s.discount / 100)
        : s.price

    return sum + finalPrice
  }, 0)

  // SUBMIT
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (loading) return

    try {
      setLoading(true)

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...values,
          services: services.map(s => s._id)
        })
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || "Greška")
        return
      }

      toast.success("Termin uspešno zakazan!")

      // 🔥 FIXED ROUTE
      router.push(`/booking/pending/${data._id}`)

      setAppointments(prev => [...prev, data])
      form.reset()

    } catch (err) {
      console.error(err)
      toast.error("Server error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 grid md:grid-cols-3 gap-6">

      {/* LEVO */}
      <div className="md:col-span-2 space-y-4">

        <h2 className="text-lg font-semibold">
          Koji termin Vam najviše odgovara?
        </h2>

        <Card>
          <CardContent className="p-4 space-y-4">

            <TimePicker
              selectedServices={services}
              info={info}
              appointments={appointments}
              onSelect={(date, time) => {
                form.setValue("date", date)
                form.setValue("time", time)
              }}
            />

            <p className="text-sm text-muted-foreground">
              {form.watch("date") && form.watch("time")
                ? `Izabrano: ${form.watch("date")} u ${form.watch("time")}`
                : "Niste izabrali termin"}
            </p>

          </CardContent>
        </Card>

      </div>

      {/* DESNO */}
      <div className="space-y-4">

        <Card>
          <CardHeader className="font-semibold text-lg">
            Vaše usluge
          </CardHeader>

          <CardContent className="p-2 px-3 space-y-4">

            {services.map((s) => {
              const finalPrice =
                s.discount && s.discount > 0
                  ? s.price * (1 - s.discount / 100)
                  : s.price

              return (
                <div key={s._id} className="flex justify-between">
                  <span className="text-xs">{s.name}</span>
                  <span className="text-sm">{finalPrice} RSD</span>
                </div>
              )
            })}

            <div className="border-t pt-2 font-semibold flex justify-between">
              <span>Ukupno:</span>
              <span>{total} RSD</span>
            </div>
            <span className="my-1 text-muted-foreground text-xs">Napomena: Plaćanje se obavlja na licu mesta, nakon pružene usluge.</span>
            <Button
              variant="outline"
              className="w-full mt-2"
              onClick={() => {
                const ids = services.map(s => s._id).join(",")
                router.push(`/services?selected=${ids}`)
              }}
            >
              Dodaj još usluga
            </Button>

          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-3">

            <Input placeholder="Ime" {...form.register("name")} />
            <Input placeholder="Telefon" {...form.register("phone")} />
            <Input placeholder="Email" {...form.register("email")} />

            <Button
              onClick={form.handleSubmit(onSubmit)}
              disabled={loading}
              className="w-full text-black dark:text-white"
            >
              {loading ? "Zakazivanje..." : "Potvrdi termin"}
            </Button>

          </CardContent>
        </Card>

      </div>

    </div>
  )
}