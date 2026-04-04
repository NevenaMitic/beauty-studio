import { connectDB } from "@/lib/db"
import Category from "@/models/Category"

export async function GET() {
  try {
    await connectDB()

    const categories = await Category
      .find()
      .sort({ createdAt: -1 })

    return Response.json(categories)

  } catch (error) {

    console.error("GET categories error:", error)

    return Response.json(
      { message: "Greška pri učitavanju kategorija" },
      { status: 500 }
    )
  }
}


export async function POST(req: Request) {

  try {

    await connectDB()

    const body = await req.json()

    if (!body.name || !body.description || !body.image) {
      return Response.json(
        { message: "Sva polja su obavezna" },
        { status: 400 }
      )
    }

    const category = await Category.create({
      name: body.name,
      description: body.description,
      image: body.image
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
