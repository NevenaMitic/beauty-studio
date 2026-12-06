"use client"

import { useRouter } from "next/navigation"
import ServiceList from "@/components/ServiceList"
import SelectedServicesBar from "@/components/SelectedServicesBar"
import { useState, useEffect, useRef } from "react"
import { toast } from "sonner"
import { Service, Category } from "@/types"
import LoadingSkeleton from "./LoadingSkeleton"

type Props = {
  initialSelectedIds: string[]
  initialCategoryId?: string | null
}

const MAX_SERVICES = 5

const urlFor = (categoryId: string | null) =>
  categoryId ? `/services?category=${categoryId}` : "/services"

function ServicesPage({ initialSelectedIds, initialCategoryId = null }: Props) {
  const [services, setServices] = useState<Service[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategoryId
  )
  const [selectedServices, setSelectedServices] = useState<Service[]>([])
  const [loadingServices, setLoadingServices] = useState(true)

  const router = useRouter()

  // početne vrednosti iz URL-a čitaju se samo jednom
  const initialIdsRef = useRef(initialSelectedIds)
  const initialCategoryRef = useRef(initialCategoryId)

  // menja kategoriju i drži URL u sinhronizaciji (bez ponovnog učitavanja stranice)
  const handleCategoryChange = (id: string | null) => {
    setSelectedCategory(id)
    window.history.replaceState(null, "", urlFor(id))
  }

  // SERVICES
  useEffect(() => {
    const controller = new AbortController()

    const fetchServices = async () => {
      try {
        const res = await fetch("/api/services", { signal: controller.signal })
        if (!res.ok) throw new Error(`/api/services -> ${res.status}`)
        const data: Service[] = await res.json()

        setServices(data)

        // preselect iz URL-a ako postoji
        const ids = initialIdsRef.current
        if (ids.length > 0) {
          setSelectedServices(
            data.filter((s) => ids.includes(s._id)).slice(0, MAX_SERVICES)
          )

          // očisti ?selected iz URL-a, a kategoriju zadrži
          window.history.replaceState(
            null,
            "",
            urlFor(initialCategoryRef.current)
          )
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return
        console.error(err)
        toast.error("Greška pri učitavanju usluga")
      } finally {
        if (!controller.signal.aborted) setLoadingServices(false)
      }
    }

    fetchServices()
    return () => controller.abort()
  }, [])

  // CATEGORIES
  useEffect(() => {
    const controller = new AbortController()

    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories", { signal: controller.signal })
        if (!res.ok) throw new Error(`/api/categories -> ${res.status}`)
        const data: Category[] = await res.json()
        setCategories(data)

        // ako id iz URL-a ne postoji, resetuj filter i URL
        if (
          initialCategoryRef.current &&
          !data.some((c) => c._id === initialCategoryRef.current)
        ) {
          setSelectedCategory(null)
          window.history.replaceState(null, "", urlFor(null))
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return
        console.error(err)
        toast.error("Greška pri učitavanju kategorija")
      }
    }

    fetchCategories()
    return () => controller.abort()
  }, [])

  // centriraj izabrani čip na mobilnom
  useEffect(() => {
    if (!selectedCategory || categories.length === 0) return
    document
      .getElementById(`cat-chip-${selectedCategory}`)
      ?.scrollIntoView({
        inline: "center",
        block: "nearest",
        behavior: "smooth",
      })
  }, [categories, selectedCategory])

  // FILTER
  const filteredServices = selectedCategory
    ? services.filter((s) => {
        const categoryId =
          typeof s.category === "string" ? s.category : s.category?._id

        return categoryId === selectedCategory
      })
    : services

  // SELECT SERVICE
  const handleSelectService = (service: Service) => {
    setSelectedServices((prev) => {
      const exists = prev.some((s) => s._id === service._id)

      if (exists) {
        return prev.filter((s) => s._id !== service._id)
      }

      if (prev.length >= MAX_SERVICES) {
        toast.error(`Možete izabrati maksimalno ${MAX_SERVICES} usluga`)
        return prev
      }

      return [...prev, service]
    })
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-white via-gray-100 to-gray-200 dark:from-black dark:via-zinc-900 dark:to-black" />
      <div className="pointer-events-none absolute -top-20 left-0 h-72 w-72 rounded-full bg-pink-500/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />

      {/* CONTENT */}
      <div className="relative z-10 mx-auto max-w-7xl p-4 pb-32 md:p-6">
        {/* MOBILE KATEGORIJE */}
        <div className="no-scrollbar mb-4 overflow-x-auto md:hidden">
          <div className="flex w-max gap-2">
            <button
              onClick={() => handleCategoryChange(null)}
              aria-pressed={!selectedCategory}
              className={`whitespace-nowrap rounded-full border px-4 py-2 ${
                !selectedCategory
                  ? "border-primary text-primary"
                  : "bg-transparent"
              }`}
            >
              Sve
            </button>

            {categories.map((cat) => (
              <button
                id={`cat-chip-${cat._id}`}
                key={cat._id}
                onClick={() => handleCategoryChange(cat._id)}
                aria-pressed={selectedCategory === cat._id}
                className={`whitespace-nowrap rounded-full border px-4 py-2 ${
                  selectedCategory === cat._id
                    ? "border-primary text-primary"
                    : "bg-transparent"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          {/* LEVO */}
          <div className="md:col-span-3">
            {loadingServices ? (
              <LoadingSkeleton />
            ) : filteredServices.length === 0 ? (
              <div className="flex min-h-60 flex-col items-center justify-center rounded-xl border bg-white/50 p-10 text-center backdrop-blur-md dark:bg-black/50">
                <p className="text-lg font-medium">Trenutno nema usluga</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Za izabranu kategoriju nema dostupnih usluga
                </p>
              </div>
            ) : (
              <ServiceList
                services={filteredServices}
                onSelect={handleSelectService}
                selectedServices={selectedServices}
              />
            )}
          </div>

          {/* DESNO */}
          <aside className="hidden space-y-2 md:block">
            <button
              onClick={() => handleCategoryChange(null)}
              aria-pressed={!selectedCategory}
              className={`w-full rounded-md border p-2 text-left ${
                !selectedCategory
                  ? "border-primary text-primary"
                  : "hover:bg-muted"
              }`}
            >
              Sve usluge
            </button>

            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => handleCategoryChange(cat._id)}
                aria-pressed={selectedCategory === cat._id}
                className={`w-full rounded-md border p-2 text-left ${
                  selectedCategory === cat._id
                    ? "border-primary text-primary"
                    : "hover:bg-muted"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </aside>
        </div>

        {/* BOTTOM BAR */}
        <SelectedServicesBar
          services={selectedServices}
          onNext={() => {
            const ids = selectedServices.map((s) => s._id).join(",")
            router.push(`/booking?services=${ids}`)
          }}
        />
      </div>
    </div>
  )
}

export default ServicesPage