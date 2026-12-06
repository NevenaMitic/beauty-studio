// app/api/categories/route.ts
import { connectDB } from "@/lib/db"
import Category from "@/models/Category"
import { requireAdmin, forbidden } from "@/lib/Auth"

// LISTA (javno)
export async function GET() {
  try {
    await connectDB()
    const categories = await Category.find().sort({ createdAt: -1 })
    return Response.json(categories)
  } catch (error) {
    console.error("GET categories error:", error)
    return Response.json(
      { message: "Greška pri učitavanju kategorija" },
      { status: 500 }
    )
  }
}

// CREATE (samo admin)
export async function POST(req: Request) {
  if (!(await requireAdmin())) return forbidden()

  try {
    await connectDB()
    const body = await req.json()

    const { name, description, image } = body ?? {}

    if (
      typeof name !== "string" ||
      typeof description !== "string" ||
      typeof image !== "string" ||
      !name.trim() ||
      !description.trim() ||
      !image.trim()
    ) {
      return Response.json(
        { message: "Sva polja su obavezna" },
        { status: 400 }
      )
    }

    const category = await Category.create({
      name: name.trim(),
      description: description.trim(),
      image,
    })

    return Response.json(category, { status: 201 })
  } catch (error) {
    console.error("POST categories error:", error)
    return Response.json(
      { message: "Greška pri kreiranju kategorije" },
      { status: 500 }
    )
  }
}