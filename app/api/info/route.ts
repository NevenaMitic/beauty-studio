import { connectDB } from "@/lib/db"
import Info from "@/models/Info"

export async function GET() {
  try {
    await connectDB()
    const info = await Info.findOne()
    return Response.json(info)
  } catch (error) {
    console.error("GET info error:", error)
    return Response.json(
      { message: "Greška pri učitavanju informacija" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    await connectDB()
    const body = await req.json()

    // body.workingHours mora biti objekat
    if (!body.workingHours || typeof body.workingHours !== "object") {
      return Response.json(
        { message: "Radno vreme mora biti objekat sa danima" },
        { status: 400 }
      )
    }

    const info = await Info.create(body)
    return Response.json(info, { status: 201 })
  } catch (error) {
    console.error("POST INFO error:", error)
    return Response.json(
      { message: "Greška pri kreiranju informacija" },
      { status: 500 }
    )
  }
}

export async function PUT(req: Request) {
  try {
    await connectDB()
    const body = await req.json()

    if (!body.workingHours || typeof body.workingHours !== "object") {
      return Response.json(
        { message: "Radno vreme mora biti objekat sa danima" },
        { status: 400 }
      )
    }

    const info = await Info.findOneAndUpdate(
      {},
      body,
      { new: true, upsert: true }
    )
    return Response.json(info)
  } catch (error) {
    console.error("PUT INFO error:", error)
    return Response.json(
      { message: "Greška pri ažuriranju informacija" },
      { status: 500 }
    )
  }
}