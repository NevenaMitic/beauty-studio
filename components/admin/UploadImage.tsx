"use client"

import { useState } from "react"
import Image from "next/image"
import { UploadButton } from "@uploadthing/react"
import type { OurFileRouter } from "@/app/api/uploadthing/core"
import { Button } from "@/components/ui/button"

interface UploadImageProps {
  showPreview?: boolean
  initialImage?: string
  multiple?: boolean
  onUpload: (urls: string | string[] | null) => void
}

export default function UploadImage({
  showPreview = true,
  multiple = false,
  onUpload
}: UploadImageProps) {

  const [images, setImages] = useState<string[]>([])

  const handleRemove = (index: number) => {

    const updated = images.filter((_, i) => i !== index)

    setImages(updated)

    if (multiple) {
      onUpload(updated)
    } else {
      onUpload(null)
    }

  }

  return (
    <div className="flex flex-col gap-4">

      {/* PREVIEW */}

     {showPreview && images.length > 0 && (
        <div className="flex gap-3 flex-wrap">

          {images.map((img, index) => (

            <div
              key={index}
              className="relative w-28 h-28 rounded-md overflow-hidden border shadow-sm"
            >

              <Image
                src={img}
                alt="Preview"
                fill
                className="object-cover"
              />

              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="absolute top-2 right-2"
                onClick={() => handleRemove(index)}
              >
                Obriši
              </Button>

            </div>

          ))}

        </div>
      )}

      {/* UPLOAD */}

      {(!images.length || multiple) && (
        <div className="border-2 border-dashed rounded-lg p-6 flex justify-center items-center">

          <UploadButton<OurFileRouter, "imageUploader">
            endpoint="imageUploader"

            onClientUploadComplete={(res) => {

              const urls = res.map(file => file.url)

              if (multiple) {

                const updated = [...images, ...urls]
                setImages(updated)
                onUpload(updated)

              } else {

                const url = urls[0]
                setImages([url])
                onUpload(url)

              }

            }}

            onUploadError={(error: Error) => {
              alert(`Upload error: ${error.message}`)
            }}

          />

        </div>
      )}

    </div>
  )
}