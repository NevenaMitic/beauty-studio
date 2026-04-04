"use client"

import { useEffect, useState } from "react"
import CategoryForm from "@/components/admin/CategoriesForm"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger
} from "@/components/ui/sheet"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"
import CategoriesCards from "@/components/admin/CategoriesCards"
import { Category } from "@/types"

function CategoriesPage() {

  const [open, setOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(true)

  const loadCategories = async () => {
  try {
    setLoading(true)

    const res = await fetch("/api/categories")
    const data = await res.json()

    setCategories(data)
  } catch (err) {
    console.error(err)
  } finally {
    setLoading(false)
  }
}

  useEffect(() => {
    loadCategories()
  }, [])

  const handleDelete = (id: string) => {
    setCategories(prev =>
      prev.filter(cat => cat._id !== id)
    )
  }

  const handleEdit = (category: Category) => {
    setSelectedCategory(category)
    setOpen(true)
  }

  return (
    <div className="px-4 pt-2">

      <div className="flex items-center justify-between">

        <h1 className="text-2xl font-semibold">
          Kategorije
        </h1>

        {/* MOBILE SHEET */}

        <Sheet open={open} onOpenChange={setOpen}>

          <SheetTrigger asChild className="xl:hidden">
            <Button
              onClick={() => setSelectedCategory(null)}
              className="text-black dark:text-white"
            >
              Dodaj kategoriju
            </Button>
          </SheetTrigger>

          <SheetContent
            side="right"
            className="w-full sm:w-105 overflow-y-auto"
          >

            <VisuallyHidden>
              <SheetTitle>
                {selectedCategory ? "Izmeni kategoriju" : "Dodaj kategoriju"}
              </SheetTitle>
            </VisuallyHidden>

            <CategoryForm
              category={selectedCategory}
              onCreated={() => {
                loadCategories()
                setSelectedCategory(null)
                setOpen(false)
              }}
            />

          </SheetContent>

        </Sheet>

      </div>

      <Separator className="my-4" />

      <div className="flex gap-6">

        {/* LISTA KATEGORIJA */}

        <div className="flex-1">

          <CategoriesCards
            categories={categories}
            onDelete={handleDelete}
            onEdit={handleEdit}
            loading={loading}
          />

        </div>

        {/* DESKTOP FORMA */}

        <div className="hidden xl:block w-95 sticky top-6 self-start">

          <CategoryForm
            category={selectedCategory}
            onCreated={() => {
              loadCategories()
              setSelectedCategory(null)
            }}
          />

        </div>

      </div>

    </div>
  )
}

export default CategoriesPage