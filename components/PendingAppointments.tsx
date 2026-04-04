"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner"
import Image from "next/image"
import LoadingSkeleton from "./LoadingSkeleton"

export default function PendingAppointments({ id }: { id: string }) {
  const router = useRouter()

  const [appointment, setAppointment] = useState<any>(null)

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const res = await fetch(`/api/appointments/${id}`)
        const data = await res.json()
        setAppointment(data)
      } catch {
        toast.error("Greška pri učitavanju termina")
      }
    }

    if (id) fetchAppointment()
  }, [id])

  const cancelAppointment = async () => {
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "DELETE"
      })

      if (!res.ok) throw new Error()

      toast.success("Termin otkazan")
      router.push("/")
    } catch {
      toast.error("Greška pri otkazivanju")
    }
  }

  if (!appointment) {
    return (
      <LoadingSkeleton/>
    )
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-lg space-y-4">

        <Card className="rounded-2xl shadow-md">
          <CardContent className="text-center space-y-3">

            <div className="flex justify-center">
              <Image src="/pending.gif" alt="pending" width={200} height={200} />
            </div>

            <h2 className="text-xl sm:text-2xl font-semibold">
              Zahtev je poslat
            </h2>

            <p className="text-sm sm:text-base text-muted-foreground">
              Uskoro ćete dobiti email o statusu termina.
            </p>

            <p className="text-xs text-muted-foreground">
              Termin mora biti potvrđen od strane vlasnika.
            </p>

            <div className="inline-block bg-yellow-100 text-primary text-sm px-3 py-1 rounded-full">
              Status: Na čekanju
            </div>

            <div className="border-t flex flex-row pt-4 text-sm justify-between">
              <p>
                <span className="font-medium">Datum:</span> {appointment.date}
              </p>
              <p>
                <span className="font-medium">Vreme:</span> {appointment.time}
              </p>
            </div>

          </CardContent>
        </Card>

        <div className="flex flex-col gap-3">

          <Button
            variant="destructive"
            className="w-full"
            onClick={cancelAppointment}
          >
            Otkaži termin
          </Button>

          <Button
            variant="outline"
            className="w-full"
            onClick={() =>
              router.push(`/booking/edit/${appointment._id}`)
            }
          >
            Promeni termin
          </Button>

        </div>

      </div>

    </div>
  )
}