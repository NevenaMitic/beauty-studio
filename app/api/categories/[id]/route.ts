// app/api/categories/[id]/route.ts
import mongoose from "mongoose"
import { connectDB } from "@/lib/db"
import Category from "@/models/Category"
import Service from "@/models/Service"
import { requireAdmin, forbidden } from "@/lib/Auth"

type Ctx = { params: Promise<{ id: string }> }

const badId = () => Response.json({ message: "Neispravan ID" }, { status: 400 })
const notFound = () =>
  Response.json({ message: "Kategorija nije pronađena" }, { status: 404 })

// JEDNA KATEGORIJA (javno)
export async function GET(_req: Request, context: Ctx) {
  try {
    const { id } = await context.params
    if (!mongoose.isValidObjectId(id)) return badId()

    await connectDB()
    const category = await Category.findById(id)

    return category ? Response.json(category) : notFound()
  } catch (error) {
    console.error("GET category error:", error)
    return Response.json(
      { message: "Greška pri učitavanju kategorije" },
      { status: 500 }
    )
  }
}

// IZMENA (samo admin): menjaju se samo ova tri polja
export async function PUT(req: Request, context: Ctx) {
  if (!(await requireAdmin())) return forbidden()

  try {
    const { id } = await context.params
    if (!mongoose.isValidObjectId(id)) return badId()

    const body = (await req.json()) ?? {}

    const update: Record<string, string> = {}
    for (const key of ["name", "description", "image"] as const) {
      if (typeof body[key] === "string") update[key] = body[key]
    }

    await connectDB()
    const category = await Category.findByIdAndUpdate(id, update)

    return category ? Response.json({ success: true }) : notFound()
  } catch (error) {
    console.error("PUT category error:", error)
    return Response.json(
      { message: "Greška pri ažuriranju kategorije" },
      { status: 500 }
    )
  }
}

// GALERIJA KATEGORIJE (samo admin)
export async function PATCH(req: Request, context: Ctx) {
  if (!(await requireAdmin())) return forbidden()

  try {
    const { id } = await context.params
    if (!mongoose.isValidObjectId(id)) return badId()

    const body = await req.json()

    if (!Array.isArray(body?.galleryImages)) {
      return Response.json(
        { message: "galleryImages mora biti niz" },
        { status: 400 }
      )
    }

    await connectDB()
    const category = await Category.findByIdAndUpdate(
      id,
      { galleryImages: body.galleryImages },
      { returnDocument: "after" }
    )

    return category ? Response.json(category) : notFound()
  } catch (error) {
    console.error("PATCH category error:", error)
    return Response.json(
      { message: "Greška pri ažuriranju galerije" },
      { status: 500 }
    )
  }
}

// BRISANJE (samo admin)
export async function DELETE(_req: Request, context: Ctx) {
  if (!(await requireAdmin())) return forbidden()

  try {
    const { id } = await context.params
    if (!mongoose.isValidObjectId(id)) return badId()

    await connectDB()

    const category = await Category.findById(id)
    if (!category) return notFound()

    // ukloni kategoriju iz svih usluga, pa je obriši
    await Service.updateMany({ category: id }, { $set: { category: null } })
    await Category.findByIdAndDelete(id)

    return Response.json({ success: true })
  } catch (error) {
    console.error("DELETE category error:", error)
    return Response.json(
      { message: "Greška pri brisanju kategorije" },
      { status: 500 }
    )
  }
}