"use client"

import React from "react"
import Image from "next/image"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Category } from "@/types"
import DeleteButton from "../ui/delete-button"
import { toast } from "sonner"
import { Pencil } from "lucide-react"
import LoadingSkeleton from "../LoadingSkeleton"

interface CategoriesCardsProps {
  categories: Category[]
  onDelete: (id: string) => void
  onEdit: (category: Category) => void
  loading: boolean
}

const CategoriesCards: React.FC<CategoriesCardsProps> = ({
  categories,
  onDelete,
  onEdit,
  loading
}) => {


  if (loading) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="space-y-2">
          <LoadingSkeleton className="h-56 w-full" />
          <LoadingSkeleton className="h-4 w-2/3" />
          <LoadingSkeleton className="h-3 w-full" />
        </div>
      ))}
    </div>
  )
}

  if (categories.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        Trenutno nema kategorija.
      </div>
    )
  }

  const deleteCategory = async (id: string) => {

    const res = await fetch(`/api/categories/${id}`, {
      method: "DELETE",
    })

    if (!res.ok) {
      toast.error("Greška pri brisanju kategorije")
      return
    }

    toast.success("Kategorija je uspešno obrisana!")

    onDelete(id)
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {categories.map((category) => (
        <Card
          key={category._id}
          className="relative overflow-hidden group cursor-pointer p-0"
        >

          <div className="relative w-full h-56 bg-muted">

            {category.image && (
              <Image
                src={category.image}
                alt={category.name}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            )}

          </div>

          <div className="absolute bottom-0 w-full bg-linear-to-t from-black/90 text-white to-transparent p-3 flex flex-col gap-1">

            <h3 className="font-semibold text-base">{category.name}</h3>

            {category.description && (
              <p className="text-xs line-clamp-2">
                {category.description}
              </p>
            )}

            <div className="flex gap-1 mt-1">

              <Button size="icon" variant="ghost" onClick={() => onEdit(category)} className="bg-transparent text-white">
                <Pencil/>
              </Button>

              <DeleteButton
                onConfirm={() => deleteCategory(category._id)}
                title={`Da li ste sigurni da želite obrisati kategoriju "${category.name}"?`}
                description="Ova kategorija će biti trajno obrisana."
              />

            </div>

          </div>

        </Card>
      ))}
    </div>
  )
}

export default CategoriesCards