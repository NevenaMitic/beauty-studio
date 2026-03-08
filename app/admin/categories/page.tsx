"use client"

import { useState } from "react"
import CategoriesCards, { sampleCategories } from "@/components/admin/CategoriesCards"
import CategoryForm from "@/components/admin/CategoriesForm"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"

function CategoriesPage() {

  const [open, setOpen] = useState(false)

  return (
    <div className="h-screen flex flex-col">

      {/* HEADER */}
      <div>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Kategorije</h1>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button>Dodaj kategoriju</Button>
            </SheetTrigger>

            <SheetContent side="right" className="w-full sm:w-100">
              <VisuallyHidden>
                <SheetTitle>Dodaj kategoriju</SheetTitle>
              </VisuallyHidden>
              <CategoryForm />
            </SheetContent>
          </Sheet>
        </div>

        <Separator className="my-4" />
      </div>

      {/* CONTENT */}
      <div className="flex flex-1 overflow-hidden">

        {/* KARTICE */}
        <div className="flex-1 overflow-y-auto p-2 h-[calc(100vh-120px)]">
          <CategoriesCards categories={sampleCategories} />
        </div>

        {/* SIDEBAR */}
        <div className="hidden md:block w-95 border-l p-2 h-[calc(100vh-120px)]">
          <CategoryForm />
        </div>

      </div>
    </div>
  )
}

export default CategoriesPage