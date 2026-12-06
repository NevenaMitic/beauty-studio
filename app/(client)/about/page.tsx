"use client"

import { useEffect, useState } from "react"
import LoadingSkeleton from "@/components/LoadingSkeleton"

type InfoType = {
  description?: string
}

export default function AboutPage() {
  const [info, setInfo] = useState<InfoType | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function fetchInfo() {
      try {
        const res = await fetch("/api/info")
        if (!res.ok) throw new Error(`/api/info -> ${res.status}`)

        const data = await res.json()
        if (!cancelled) setInfo(data)
      } catch (err) {
        console.error(err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchInfo()
    return () => {
      cancelled = true
    }
  }, [])

  // Paragrafi se odvajaju praznim redom; jedan prelom reda ostaje unutar paragrafa
  const paragraphs =
    info?.description
      ?.split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean) ?? []

  return (
  <div
    className="relative flex min-h-screen items-center justify-center px-4 py-12 md:py-16"
    style={{
      backgroundImage: "url('/banner.avif')",
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed",
    }}
  >
    {/* Overlay */}
    <div className="pointer-events-none absolute inset-0 bg-black/50" />

    <article className="relative z-10 w-full max-w-5xl rounded-2xl border border-white/10 bg-black/45 px-6 py-8 shadow-2xl backdrop-blur-md sm:px-10 md:px-12 md:py-10">
      <header className="mb-6 text-center">
        <h1 className="text-sm font-light uppercase tracking-[0.3em] text-white/70">
          O nama
        </h1>
        <div className="mx-auto mt-4 h-px w-12 bg-white/40" />
      </header>

      {loading ? (
        <div className="space-y-4">
          <LoadingSkeleton count={4} className="h-6" />
        </div>
      ) : paragraphs.length > 0 ? (
        <div className="text-left text-base leading-7 text-white/90 md:columns-2 md:gap-12 md:text-[17px] md:leading-8">
          {paragraphs.map((para, i) => (
            <p
              key={i}
              className="mb-5 whitespace-pre-line break-inside-avoid-column last:mb-0"
            >
              {para}
            </p>
          ))}
        </div>
      ) : (
        <p className="text-center text-white/70">
          Opis salona trenutno nije dostupan.
        </p>
      )}
    </article>
  </div>
)
}