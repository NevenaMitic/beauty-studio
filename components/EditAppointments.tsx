"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import TimePicker from "@/components/TimePicker"
import { toast } from "sonner"
import LoadingSkeleton from "./LoadingSkeleton"

export default function EditAppointment({ id }: { id: string }) {
  const router = useRouter()

  const [appointment, setAppointment] = useState<any>(null)
  const [appointments, setAppointments] = useState<any[]>([])
  const [info, setInfo] = useState<any>(null)
  const [services, setServices] = useState<any[]>([])

  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [loading, setLoading] = useState(false)

  // fetch svega
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [aRes, allRes, infoRes] = await Promise.all([
          fetch(`/api/appointments/${id}`),
          fetch(`/api/appointments`),
          fetch(`/api/info`)
        ])

        const aData = await aRes.json()
        const allData = await allRes.json()
        const infoData = await infoRes.json()

        setAppointment(aData)
        setAppointments(allData)
        setInfo(infoData)
        setServices(aData.services)

        setDate(aData.date)
        setTime(aData.time)

      } catch {
        toast.error("Greška pri učitavanju")
      }
    }

    if (id) fetchData()
  }, [id])

  const updateAppointment = async () => {
    try {
      setLoading(true)

      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          date,
          time,
          services: services.map((s: any) => s._id)
        })
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error)
        return
      }

      toast.success("Termin uspešno izmenjen")

      router.push(`/booking/pending/${data._id}`)

    } catch {
      toast.error("Greška")
    } finally {
      setLoading(false)
    }
  }

  if (!appointment || !info) {
    return <LoadingSkeleton/>
  }

  return (
    <div className="max-w-xl mx-auto p-6 space-y-4">

      <Card>
        <CardContent className="p-4 space-y-4">

          <h2 className="font-semibold text-lg">
            Promeni termin
          </h2>

          <TimePicker
            selectedServices={services}
            info={info}
            appointments={appointments}
            excludeId={id}
            onSelect={(d, t) => {
              setDate(d)
              setTime(t)
            }}
          />

          <p className="text-sm">
            Izabrano: {date} u {time}
          </p>

        </CardContent>
      </Card>

      <Button
        onClick={updateAppointment}
        disabled={loading}
        className="w-full text-black dark:text-white"
      >
        {loading ? "Čuvanje..." : "Sačuvaj izmene"}
      </Button>

    </div>
  )
}