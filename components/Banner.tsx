"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Info } from "@/types"

function Banner() {
  const [info, setInfo] = useState<Info | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    const fetchInfo = async () => {
      try {
        const res = await fetch("/api/info", { signal: controller.signal })
        if (!res.ok) throw new Error(`/api/info -> ${res.status}`)
        setInfo(await res.json())
      } catch (err) {
        if ((err as Error).name !== "AbortError") console.error(err)
      }
    }

    fetchInfo()
    return () => controller.abort()
  }, [])

  if (!info) {
    return <div className="h-screen w-full animate-pulse bg-black" />
  }

  const imageSrc = info.image || "/logo.png"

  return (
    <div className="relative flex h-screen w-full items-center">
      {/* SLIKA: pozadina na mobilnom, desna polovina na desktopu */}
      <div className="absolute inset-0 md:relative md:inset-auto md:order-2 md:h-full md:w-1/2">
        <Image
          src={imageSrc}
          alt="Banner"
          fill
          priority
          quality={90}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-black/60 md:bg-transparent md:bg-linear-to-l md:from-black/40 md:via-black/20 md:to-transparent" />
      </div>

      {/* TEKST */}
      <div className="relative z-10 w-full space-y-4 px-6 md:order-1 md:w-1/2 md:px-12">
        <h1 className="text-3xl font-semibold text-white/80 md:text-5xl md:text-black/80 dark:text-white/80">
          Sve što vam je potrebno za savršen izgled
        </h1>

        <p className="max-w-md text-sm text-white/80 md:text-base md:text-muted-foreground">
          Online zakazivanje bez čekanja – brzo, jednostavno i dostupno u svakom trenutku.
        </p>
      </div>
    </div>
  )
}

export default Banner