"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import axios from "axios"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import UploadImage from "@/components/admin/UploadImage"
import DeleteButton from "@/components/ui/delete-button"



interface Category {
  _id: string
  name: string
  galleryImages?: string[]
}

function GalleryPage() {

  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [images, setImages] = useState<string[]>([])

  // UCITAVANJE KATEGORIJA

  const fetchCategories = async () => {
    const res = await axios.get("/api/categories")
    setCategories(res.data)
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  // KADA SE IZABERE KATEGORIJA
  const handleSelectCategory = (category: Category) => {
  setSelectedCategory(category)
  setImages(category.galleryImages || [])
}

  //BRISANJE SLIKA
  const handleDeleteImage = async (img: string) => {

    if (!selectedCategory) return

    const updatedImages = images.filter((i) => i !== img)

    setImages(updatedImages)

    await axios.patch(`/api/categories/${selectedCategory._id}`, {
      galleryImages: updatedImages
    })
  }

  // DODAVANJE SLIKA

  const handleUpload = async (urls: string | string[] | null) => {

    console.log("UPLOAD URLS:", urls)

    if (!selectedCategory || !urls) return

    const newImages = Array.isArray(urls) ? urls : [urls]

    const updatedImages = [...new Set([...images, ...newImages])]

    setImages(updatedImages)

    await axios.patch(`/api/categories/${selectedCategory._id}`, {
      galleryImages: updatedImages
    })

    setSelectedCategory({
      ...selectedCategory,
      galleryImages: updatedImages
    })
  }

  return (
    <div className="space-y-6 p-4">

      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Galerija</h1>
        <p className="text-sm text-muted-foreground">
          Upravljajte slikama radova po kategorijama.
        </p>
      </div>

      <Separator />

      {/* KATEGORIJE */}

      <Card className="shadow-xl">

        <CardHeader>
          <CardTitle>Kategorije</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">

          <div className="flex flex-wrap gap-3">

            {categories.map((cat) => (

              <Button
                key={cat._id}
                variant={selectedCategory?._id === cat._id ? "default" : "outline"}
                className="text-black dark:text-white shadow-xl"
                onClick={() => handleSelectCategory(cat)}
              >
                {cat.name}
              </Button>

            ))}

          </div>

          <p className="text-sm text-muted-foreground">
            Izaberite kategoriju da biste dodali ili promenili slike.
          </p>

        </CardContent>

      </Card>

      {/* UPLOAD SLIKA */}

      {selectedCategory && (

        <Card className="shadow-xl">

          <CardHeader>
            <CardTitle className="text-xl font-bold">
              {selectedCategory.name}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">

            <UploadImage
              key={selectedCategory._id}
              multiple
              onUpload={handleUpload}
              showPreview={false}
            />

            {/* GALERIJA */}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

              {images.map((img, index) => (

                <div
                  key={index}
                  className="relative h-32 rounded-lg overflow-hidden border"
                >

                  <Image
                    src={img}
                    alt="Gallery"
                    fill
                    className="object-cover"
                  />

                  <div className="absolute bottom-1 right-1">
                    <DeleteButton
                      title="Obrisati sliku?"
                      description="Ova slika će biti uklonjena iz galerije."
                      onConfirm={() => handleDeleteImage(img)}
                    />
                  </div>

                </div>

              ))}

            </div>

          </CardContent>

        </Card>

      )}

    </div>
  )
}

export default GalleryPage