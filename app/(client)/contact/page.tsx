"use client"

import { useEffect, useState } from "react"
import { Phone, Mail, MapPin, Clock } from "lucide-react"
import LoadingSkeleton from "@/components/LoadingSkeleton"

type WorkingHours = {
  [key: string]: {
    start: string
    end: string
  }
}

type InfoType = {
  address: string
  phone: string
  email: string
  workingHours: WorkingHours
}

const daysMap: { [key: string]: string } = {
  "1": "Ponedeljak",
  "2": "Utorak",
  "3": "Sreda",
  "4": "Četvrtak",
  "5": "Petak",
  "6": "Subota",
  "0": "Nedelja",
}

const orderedDays = ["1", "2", "3", "4", "5", "6", "0"]

export default function ContactPage() {
  const [info, setInfo] = useState<InfoType | null>(null)
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const res = await fetch("/api/info")
        const data = await res.json()
        setInfo(data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchInfo()
  }, [])

  // ucitavanje skeleton-a dok se info ne ucita
  if (loading) {
    return (
      <div className="relative min-h-screen px-6 py-16 flex items-center justify-center overflow-hidden">

        {/* Background */}
        <div className="absolute inset-0 bg-linear-to-br from-white via-gray-100 to-gray-200 dark:from-black dark:via-zinc-900 dark:to-black" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,180,120,0.25),transparent_60%)]" />
        <div className="absolute -top-20 -left-20 w-72 h-72 bg-orange-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-pink-500/20 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-5xl w-full grid md:grid-cols-2 gap-10">

          {/* Levi skeleton */}
          <div className="space-y-4">
            <LoadingSkeleton count={3} className="h-6" />
            <LoadingSkeleton className="h-24" />
            <LoadingSkeleton className="h-10" />
          </div>

          {/* Desni skeleton */}
          <div className="space-y-3">
            <LoadingSkeleton count={7} className="h-6" />
          </div>

        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen px-6 py-16 flex items-center justify-center overflow-hidden">

      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-br from-white via-gray-100 to-gray-200 dark:from-black dark:via-zinc-900 dark:to-black" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,180,120,0.25),transparent_60%)]" />
      <div className="absolute -top-20 -left-20 w-72 h-72 bg-orange-500/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-pink-500/20 rounded-full blur-3xl" />

      {/* Sadržaj */}
      <div className="relative z-10 max-w-5xl w-full grid md:grid-cols-2 gap-10">

        {/* Levo */}
        <div className="space-y-6">
          <h1 className="text-3xl font-light">Kontakt</h1>

          {/* Telefon */}
          <div className="flex items-center gap-4">
            <Phone className="text-primary" />
            <a href={`tel:${info?.phone}`} className="hover:underline">
              {info?.phone}
            </a>
          </div>

          {/* Adresa */}
          <div className="flex items-center gap-4">
            <MapPin className="text-primary" />
            <span>{info?.address}</span>
          </div>

          {/* Email */}
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <Mail className="text-primary" />
              <span>{info?.email}</span>
            </div>

            <textarea
              placeholder="Vaša poruka..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 rounded-lg bg-black/10 dark:bg-white/10 border border-black/10 dark:border-white/10 focus:outline-none focus:border-black/30 dark:focus:border-white/30"
            />

            <a
              href={`mailto:${info?.email}?subject=Upit&body=${encodeURIComponent(message)}`}
              className="inline-block px-4 py-2 rounded-lg transition border border-primary text-primary hover:bg-primary hover:text-white"
            >
              Pošalji email
            </a>
          </div>
        </div>

        {/* Desno */}
        <div className="border border-primary backdrop-blur-md rounded-2xl p-6 shadow-2xl transition hover:scale-[1.02]">
          <h2 className="text-3xl font-light mb-6 flex items-center gap-2">
            <Clock className="text-primary" />
            Radno vreme
          </h2>

          <div className="space-y-3">
            {orderedDays.map((day) => {
              const hours = info?.workingHours?.[day]

              return (
                <div
                  key={day}
                  className="flex justify-between border-b border-black/10 dark:border-white/10 pb-2"
                >
                  <span>{daysMap[day]}</span>
                  <span>
                    {hours?.start && hours?.end
                      ? `${hours.start} - ${hours.end}`
                      : "Zatvoreno"}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}