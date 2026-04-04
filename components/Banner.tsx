"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Info } from "@/types"

function Banner() {
    const [info, setInfo] = useState<Info | null>(null)

    useEffect(() => {
        const fetchInfo = async () => {
            try {
                const res = await fetch("/api/info")
                const data = await res.json()
                setInfo(data)
            } catch (err) {
                console.log(err)
            }
        }

        fetchInfo()
    }, [])

    if (!info) {
        return (
            <div className="w-full h-screen bg-black animate-pulse" />
        )
    }

    const imageSrc = info.image || "/logo.png"

    return (
        <div className="w-full h-screen flex items-center relative">

            {/* BACKGROUND IMAGE (mobile + desktop) */}
            <div className="absolute inset-0 md:hidden">
                <Image
                    src={imageSrc}
                    alt="Banner"
                    fill
                    priority
                    quality={100}
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-black/60" />
            </div>

            {/* LEFT (TEXT) */}
            <div className="relative z-10 w-full md:w-1/2 px-6 md:px-12 space-y-4">
                <h1 className="text-3xl md:text-5xl font-semibold text-white/80 md:text-black/80 dark:text-white/80">
                    Sve što vam je potrebno za savršen izgled
                </h1>

                <p className="text-sm md:text-base max-w-md text-white/80 md:text-muted-foreground">
                    Online zakazivanje bez čekanja – brzo, jednostavno i dostupno u svakom trenutku.
                </p>
            </div>

            {/* RIGHT (desktop only) */}
            <div className="hidden md:block w-1/2 h-full relative">
                <Image
                    src={imageSrc}
                    alt="Banner"
                    fill
                    priority
                    quality={100}
                    sizes="50vw"
                    className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-linear-to-l from-black/40 via-black/20 to-transparent" />
            </div>

        </div>
    )
}

export default Banner