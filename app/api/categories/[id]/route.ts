import { connectDB } from "@/lib/db"
import Category from "@/models/Category"
import Service from "@/models/Service"

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {

  const { id } = await context.params

  await connectDB()

  // ukloni kategoriju iz svih servisa
  await Service.updateMany(
    { category: id },
    { $set: { category: null } }
  )

  // obriši kategoriju
  await Category.findByIdAndDelete(id)

  return Response.json({ success: true })
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {

  const { id } = await context.params
  const body = await req.json()

  await connectDB()

  await Category.findByIdAndUpdate(id, body)

  return Response.json({ success: true })
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {

    const { id } = await context.params
    await connectDB()

    const body = await req.json()
    console.log("PATCH BODY:", body)

    const category = await Category.findByIdAndUpdate(
      id,
      {
        galleryImages: body.galleryImages
      },
      {
        returnDocument: "after"
      }
    )

    return Response.json(category)

  } catch (error) {

    console.error("PATCH category error:", error)

    return Response.json(
      { message: "Greška pri ažuriranju galerije" },
      { status: 500 }
    )

  }
}

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params

    await connectDB()

    const category = await Category.findById(id)

    if (!category) {
      return Response.json(
        { message: "Kategorija nije pronađena" },
        { status: 404 }
      )
    }

    return Response.json(category)

  } catch (error) {
    console.error("GET category error:", error)

    return Response.json(
      { message: "Greška pri učitavanju kategorije" },
      { status: 500 }
    )
  }
}