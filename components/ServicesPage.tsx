"use client"

import { useRouter } from "next/navigation"
import ServiceList from "@/components/ServiceList"
import SelectedServicesBar from "@/components/SelectedServicesBar"
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { Service, Category } from "@/types"
import LoadingSkeleton from "./LoadingSkeleton"

type Props = {
  initialSelectedIds: string[]
}

function ServicesPage({ initialSelectedIds }: Props) {
  const [services, setServices] = useState<Service[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedServices, setSelectedServices] = useState<Service[]>([])
  const [loadingServices, setLoadingServices] = useState(true)

  const router = useRouter()

  // SERVICES
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch("/api/services")
        const data = await res.json()

        setServices(data)

        // preselect iz URL-a ako postoji
        if (initialSelectedIds.length > 0) {
          const preselected = data.filter((s: Service) =>
            initialSelectedIds.includes(s._id)
          )
          setSelectedServices(preselected)

          // očisti query iz URL-a
          router.replace("/services")
        }
      } catch {
        toast.error("Greška pri učitavanju usluga")
      } finally {
        setLoadingServices(false)
      }
    }

    fetchServices()
  }, [initialSelectedIds, router])

  // CATEGORIES
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories")
        const data = await res.json()
        setCategories(data)
      } catch {
        toast.error("Greška pri učitavanju kategorija")
      }
    }

    fetchCategories()
  }, [])

  // FILTER
  const filteredServices = selectedCategory
    ? services.filter((s) => {
      const categoryId =
        typeof s.category === "string"
          ? s.category
          : s.category._id

      return categoryId === selectedCategory
    })
    : services

  //  SELECT SERVICE
  const handleSelectService = (service: Service) => {
    setSelectedServices((prev) => {
      const exists = prev.find((s) => s._id === service._id)

      if (exists) {
        return prev.filter((s) => s._id !== service._id)
      }

      if (prev.length >= 5) {
        toast.error("Možete izabrati maksimalno 5 usluga")
        return prev
      }

      return [...prev, service]
    })
  }

  return (
    <div className="relative min-h-screen overflow-hidden">

      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-br from-white via-gray-100 to-gray-200 dark:from-black dark:via-zinc-900 dark:to-black" />
      <div className="absolute -top-20 left-0 w-72 h-72 bg-pink-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-orange-500/20 blur-3xl rounded-full" />

      {/* CONTENT */}
      <div className="relative z-10 max-w-7xl mx-auto p-4 md:p-6 pb-32">

        {/* MOBILE KATEGORIJE */}
        <div className="md:hidden mb-4 overflow-x-auto no-scrollbar">
          <div className="flex gap-2 w-max">

            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full border whitespace-nowrap ${!selectedCategory
                  ? "text-primary border-primary"
                  : "bg-transparent"
                }`}
            >
              Sve
            </button>

            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => setSelectedCategory(cat._id)}
                className={`px-4 py-2 rounded-full border whitespace-nowrap ${selectedCategory === cat._id
                    ? "text-primary border-primary"
                    : "bg-transparent"
                  }`}
              >
                {cat.name}
              </button>
            ))}

          </div>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

          {/* LEVO */}
          <div className="md:col-span-3">

            {loadingServices ? (
              
                <LoadingSkeleton/>
            
            ) : filteredServices.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full border rounded-xl p-10 text-center bg-white/50 dark:bg-black/50 backdrop-blur-md">
                <p className="text-lg font-medium">
                  Trenutno nema usluga
                </p>
                <p className="text-sm text-muted-foreground mt-2">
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
          <div className="space-y-2 hidden md:block">

            <button
              onClick={() => setSelectedCategory(null)}
              className={`w-full text-left p-2 rounded-md border ${!selectedCategory
                  ? "text-primary border-primary"
                  : "hover:bg-muted"
                }`}
            >
              Sve usluge
            </button>

            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => setSelectedCategory(cat._id)}
                className={`w-full text-left p-2 rounded-md border ${selectedCategory === cat._id
                    ? "text-primary border-primary"
                    : "hover:bg-muted"
                  }`}
              >
                {cat.name}
              </button>
            ))}

          </div>

        </div>

        {/* BOTTOM BAR */}
        <SelectedServicesBar
          services={selectedServices}
          onNext={() => {
            const ids = selectedServices.map(s => s._id).join(",")
            router.push(`/booking?services=${ids}`)
          }}
        />

      </div>
    </div>
  )
}

export default ServicesPage