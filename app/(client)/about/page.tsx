"use client"

import { useEffect, useState } from "react"

type InfoType = {
  description: string
}

export default function AboutPage() {
  const [info, setInfo] = useState<InfoType | null>(null)

  useEffect(() => {
    const fetchInfo = async () => {
      const res = await fetch("/api/info")
      const data = await res.json()
      setInfo(data)
    }

    fetchInfo()
  }, [])

  return (
    <div
      className="relative min-h-screen flex items-center justify-center p-6"
      style={{
        backgroundImage: "url('/banner.avif')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

      {/* Content */}
      <div className="relative z-10 max-w-3xl text-center text-white">
        <h1 className="text-base font-light uppercase text-white/50 mb-8">
          O nama
        </h1>

        <div className="text-base md:text-base leading-8 text-gray-200">
          {info?.description
            ?.split("\n\n")
            .map((para, i) => (
              <p key={i} className="mb-5">
                {para}
              </p>
            ))}
        </div>
      </div>
    </div>
  )
}