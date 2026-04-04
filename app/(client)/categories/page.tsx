"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Category } from "@/types"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { motion, useAnimation } from "framer-motion"
import { Button } from "@/components/ui/button"

export default function HomeCategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const router = useRouter()
    const controls = useAnimation()
    const [isMobile, setIsMobile] = useState(false)

    // detect mobile
    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768)
        }

        handleResize()
        window.addEventListener("resize", handleResize)
        return () => window.removeEventListener("resize", handleResize)
    }, [])

    // FETCH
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

    // AUTO SCROLL (desktop only)
    useEffect(() => {
        if (categories.length === 0 || isMobile) return

        controls.start({
            x: ["0%", "-50%"],
            transition: {
                ease: "linear",
                duration: 30,
                repeat: Infinity,
            },
        })
    }, [categories, controls, isMobile])

    if (categories.length === 0) return null

    return (
        <div className="my-10 space-y-6 overflow-hidden">

            {/* HEADER */}
            <div className="text-center space-y-2 px-4">
                <h2 className="text-base font-light uppercase text-muted-foreground">
                    Istaknute usluge
                </h2>

                <p className="text-sm md:text-base text-muted-foreground max-w-lg mx-auto">
                    Otkrijte naše najtraženije tretmane i pronađite savršenu uslugu za sebe.
                </p>
            </div>

            {/* SLIDER WRAPPER*/}
            <div className="overflow-hidden touch-pan-y">

                <motion.div
                    className="flex gap-4 px-4 cursor-grab active:cursor-grabbing"
                    animate={!isMobile ? controls : undefined}
                    drag="x"
                    dragConstraints={{ left: -1000, right: 0 }}
                    dragElastic={0.1}
                    dragMomentum={true}
                    dragListener={true}
                    style={{ touchAction: "pan-y" }} // KLJUČNO ZA MOBILE
                    onHoverStart={() => !isMobile && controls.stop()}
                    onHoverEnd={() =>
                        !isMobile &&
                        controls.start({
                            x: ["0%", "-50%"],
                            transition: {
                                ease: "linear",
                                duration: 30,
                                repeat: Infinity,
                            },
                        })
                    }
                >
                    {[...categories, ...categories].map((category, index) => (
                        <div
                            key={index}
                            onClick={() => router.push(`/categories/${category._id}`)}
                            className="relative min-w-55 md:min-w-65 h-40 md:h-52 rounded-xl overflow-hidden cursor-pointer group shrink-0"
                        >
                            {category.image && (
                                <Image
                                    src={category.image}
                                    alt={category.name}
                                    fill
                                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                            )}

                            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent" />

                            <div className="absolute bottom-0 p-3 text-white">
                                <h3 className="font-semibold text-base md:text-xl">
                                    {category.name}
                                </h3>
                            </div>
                        </div>
                    ))}
                </motion.div>
            </div>

            {/* BUTTON */}
            <div className="flex justify-center">
                <Button
                    className="px-6 py-2 rounded-full bg-primary hover:bg-primary-foreground text-white"
                    onClick={() => router.push("/services")}
                >
                    Vidi Sve Usluge
                </Button>
            </div>
        </div>
    )
}