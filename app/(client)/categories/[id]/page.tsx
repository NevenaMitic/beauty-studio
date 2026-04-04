"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useParams, useRouter } from "next/navigation"
import { Category, Service } from "@/types"
import { toast } from "sonner"
import ServiceList from "@/components/ServiceList"
import SelectedServicesBar from "@/components/SelectedServicesBar"
import LoadingSkeleton from "@/components/LoadingSkeleton"

export default function CategoryPage() {
    const params = useParams()
    const router = useRouter()

    const id = Array.isArray(params.id) ? params.id[0] : params.id

    const [category, setCategory] = useState<Category | null>(null)
    const [services, setServices] = useState<Service[]>([])
    const [selectedServices, setSelectedServices] = useState<Service[]>([])
    const [loading, setLoading] = useState(true)

    // FETCH
    useEffect(() => {
        const fetchData = async () => {
            try {
                if (!id) return

                const catRes = await fetch(`/api/categories/${id}`)
                if (!catRes.ok) throw new Error("Category error")
                const catData = await catRes.json()
                setCategory(catData)

                const servRes = await fetch(`/api/services?category=${id}`)
                if (!servRes.ok) throw new Error("Services error")
                const servData = await servRes.json()
                setServices(servData)

            } catch (err) {
                console.error(err)
                toast.error("Greška pri učitavanju")
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [id])

    // SELECT LOGIKA (max 5)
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

    if (loading) {
        return <LoadingSkeleton/>
    }

    if (!category) return null

    return (
        <div className="pb-32">

            {/* BANNER */}
            <div className="relative w-full h-60 md:h-80">
                <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-cover object-center"
                />

                {/* SAMO DNO */}
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-linear-to-t from-black/70 to-transparent text-white">
                    <h1 className="text-2xl md:text-4xl font-bold">
                        {category.name}
                    </h1>
                    <p className="opacity-90 mt-2 max-w-xl">
                        {category.description}
                    </p>
                </div>
            </div>

            {/* SERVICES */}
            <div className="max-w-5xl mx-auto px-4 mt-6">

                {services.length === 0 ? (
                    <div className="text-center py-10 opacity-70">
                        Nema dostupnih usluga.
                    </div>
                ) : (
                    <ServiceList
                        services={services}
                        onSelect={handleSelectService}
                        selectedServices={selectedServices}
                    />
                )}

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
    )
}