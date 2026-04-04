"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import axios from "axios"
import { ImageOff } from "lucide-react"
import { motion } from "framer-motion"
import LoadingSkeleton from "@/components/LoadingSkeleton"

type Category = {
  _id: string
  name: string
  galleryImages?: string[]
}

export default function GalleryPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [selected, setSelected] = useState<string>("all")
  const [images, setImages] = useState<string[]>([])
  const [activeImage, setActiveImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("/api/categories")
        setCategories(res.data)

        const allImages = res.data.flatMap(
          (c: Category) => c.galleryImages || []
        )
        setImages(allImages)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const filteredImages =
    selected === "all"
      ? images
      : categories.find((c) => c._id === selected)?.galleryImages || []

  // Animacija za on-scroll
  const imageVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <div className="relative min-h-screen px-6 py-16 overflow-hidden">

      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-br from-white via-gray-100 to-gray-200 dark:from-black dark:via-zinc-900 dark:to-black" />
      <div className="absolute -top-20 left-0 w-72 h-72 bg-pink-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-orange-500/20 blur-3xl rounded-full" />

      <div className="relative z-10 max-w-6xl mx-auto space-y-10">

        <h1 className="text-base font-light uppercase text-muted-foreground mb-8 text-center">
          Galerija radova
        </h1>

        {/* FILTER */}
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => setSelected("all")}
            className={`px-4 py-2 rounded-full shadow-xl border transition ${selected === "all"
                ? "bg-primary text-white dark:bg-white dark:text-primary"
                : ""
              }`}
          >
            Sve
          </button>

          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setSelected(cat._id)}
              className={`px-4 py-2 rounded-full shadow-xl border transition ${selected === cat._id
                  ? "bg-primary text-white dark:bg-white dark:text-primary"
                  : ""
                }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* EMPTY STATE ili GALERIJA */}
        {loading ? (
          <div className="columns-2 md:columns-3 gap-4 space-y-4">
            <LoadingSkeleton className="h-40 mb-4" count={6} />
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <div className="flex justify-center items-center text-5xl opacity-30"><ImageOff /></div>

            <p className="text-xl font-light">
              Nema slika u ovoj kategoriji
            </p>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Izaberite drugu kategoriju ili pogledajte sve radove
            </p>

            <button
              onClick={() => setSelected("all")}
              className="mt-4 px-5 py-2 border rounded-full hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition"
            >
              Prikaži sve
            </button>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 gap-4 space-y-4">
            {filteredImages.map((img, i) => (
              <motion.div
                key={i}
                className="relative overflow-hidden rounded-xl cursor-pointer group"
                onClick={() => setActiveImage(img)}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                variants={imageVariants}
              >
                <Image
                  src={img}
                  alt="gallery"
                  width={500}
                  height={500}
                  className="w-full h-auto object-cover transition duration-500 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition" />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* FULLSCREEN MODAL */}
      {activeImage && (
        <div
          className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 cursor-pointer"
          onClick={() => setActiveImage(null)}
        >
          <Image
            src={activeImage}
            alt="preview"
            width={1000}
            height={1000}
            className="max-h-[90vh] w-auto rounded-xl"
          />
        </div>
      )}
    </div>
  )
}