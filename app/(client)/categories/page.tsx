"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Category } from "@/types"
import { Button } from "@/components/ui/button"

const SPEED = 0.04 // px/ms ≈ 40px u sekundi
const DRAG_THRESHOLD = 5

// traka se ponavlja `copies` puta; perioda = širina jedne kopije
function getLoop(el: HTMLElement, copies: number) {
  const period = el.scrollWidth / copies
  return { period, enabled: (copies - 1) * period > el.clientWidth + 2 }
}

export default function HomeCategoriesPage() {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])

  const scrollerRef = useRef<HTMLDivElement>(null)
  const hoverRef = useRef(false)
  const interactingRef = useRef(false)
  const idleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false })

  // malo kategorija -> više kopija da traka uvek bude šira od ekrana
  const copies = categories.length < 6 ? 4 : 2

  // FETCH
  useEffect(() => {
    const controller = new AbortController()

    ;(async () => {
      try {
        const res = await fetch("/api/categories", { signal: controller.signal })
        if (!res.ok) throw new Error(`/api/categories -> ${res.status}`)
        setCategories(await res.json())
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          toast.error("Greška pri učitavanju kategorija")
        }
      }
    })()

    return () => controller.abort()
  }, [])

  useEffect(() => () => clearTimeout(idleTimer.current), [])

  // AUTO SCROLL
  useEffect(() => {
    const el = scrollerRef.current
    if (!el || categories.length === 0) return

    // start u "drugoj" kopiji da korisnik može odmah i ulevo
    const first = getLoop(el, copies)
    if (first.enabled) el.scrollLeft = first.period

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let raf = 0
    let last = performance.now()
    let pos = el.scrollLeft

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50)
      last = now
      const { period, enabled } = getLoop(el, copies)

      if (!enabled || hoverRef.current || interactingRef.current) {
        pos = el.scrollLeft // sinhronizuj sa onim što je korisnik uradio
      } else {
        pos += SPEED * dt
        if (pos >= period + 1) pos -= period
        el.scrollLeft = pos
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [categories, copies])

  // beskonačna petlja i kad korisnik sam skroluje
  const handleScroll = () => {
    const el = scrollerRef.current
    if (!el) return
    const { period, enabled } = getLoop(el, copies)
    if (!enabled) return

    if (el.scrollLeft <= 0) {
      el.scrollLeft += period
      drag.current.startScroll += period
    } else if (el.scrollLeft >= period + 1) {
      el.scrollLeft -= period
      drag.current.startScroll -= period
    }
  }

  // pauza dok korisnik interaguje, nastavak posle `delay` ms
  const hold = () => {
    interactingRef.current = true
    clearTimeout(idleTimer.current)
  }
  const release = (delay = 1500) => {
    clearTimeout(idleTimer.current)
    idleTimer.current = setTimeout(() => {
      interactingRef.current = false
    }, delay)
  }

  // drag mišem (touch ima nativni scroll)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return
    drag.current = {
      active: true,
      startX: e.clientX,
      startScroll: scrollerRef.current!.scrollLeft,
      moved: false,
    }
    hold()
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d.active) return
    const dx = e.clientX - d.startX
    if (Math.abs(dx) > DRAG_THRESHOLD) d.moved = true
    if (d.moved) scrollerRef.current!.scrollLeft = d.startScroll - dx
  }

  const endDrag = () => {
    if (!drag.current.active) return
    drag.current.active = false
    release(1000)
  }

  if (categories.length === 0) return null

  return (
    <section className="my-10 space-y-6">
      {/* HEADER */}
      <div className="space-y-2 px-4 text-center">
        <h2 className="text-base font-light uppercase text-muted-foreground">
          Istaknute usluge
        </h2>
        <p className="mx-auto max-w-lg text-sm text-muted-foreground md:text-base">
          Otkrijte naše najtraženije tretmane i pronađite savršenu uslugu za sebe.
        </p>
      </div>

      {/* SLIDER */}
      <div className="mask-[linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          onTouchStart={hold}
          onTouchEnd={() => release()}
          onTouchCancel={() => release()}
          onFocus={hold}
          onBlur={() => release()}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") hoverRef.current = true
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") {
              hoverRef.current = false
              endDrag()
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          className="no-scrollbar flex cursor-grab select-none overflow-x-auto overscroll-x-contain active:cursor-grabbing"
        >
          {Array.from({ length: copies }, (_, copy) => (
            <div
              key={copy}
              aria-hidden={copy > 0}
              className="flex shrink-0 gap-4 pr-4"
            >
              {categories.map((category) => (
                <Link
                  key={category._id}
                  href={`/services?category=${category._id}`}
                  draggable={false}
                  tabIndex={copy === 0 ? 0 : -1}
                  onClick={(e) => {
                    // da povlačenje ne okine navigaciju
                    if (drag.current.moved) e.preventDefault()
                    drag.current.moved = false
                  }}
                  className="group relative h-40 w-55 shrink-0 overflow-hidden rounded-xl md:h-52 md:w-65"
                >
                  {category.image && (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="(max-width: 768px) 220px, 260px"
                      draggable={false}
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}

                  <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent" />

                  <h3 className="absolute bottom-0 p-3 text-base font-semibold text-white md:text-xl">
                    {category.name}
                  </h3>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* BUTTON */}
      <div className="flex justify-center">
        <Button
          className="rounded-full bg-primary px-6 py-2 text-white hover:bg-primary/90"
          onClick={() => router.push("/services")}
        >
          Vidi sve usluge
        </Button>
      </div>
    </section>
  )
}