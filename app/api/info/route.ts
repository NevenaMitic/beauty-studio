// app/api/info/route.ts
import { connectDB } from "@/lib/db"
import Info from "@/models/Info"
import { requireAdmin, forbidden } from "@/lib/Auth"

// CITANJE (javno: radno vreme, telefon, adresa se prikazuju na sajtu)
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

// KREIRANJE (samo admin, i samo ako već ne postoji)
export async function POST(req: Request) {
  if (!(await requireAdmin())) return forbidden()

  try {
    await connectDB()
    const body = await req.json()

    if (!body.workingHours || typeof body.workingHours !== "object") {
      return Response.json(
        { message: "Radno vreme mora biti objekat sa danima" },
        { status: 400 }
      )
    }

    if (await Info.exists({})) {
      return Response.json(
        { message: "Informacije već postoje, koristite izmenu" },
        { status: 409 }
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

// IZMENA (samo admin)
export async function PUT(req: Request) {
  if (!(await requireAdmin())) return forbidden()

  try {
    await connectDB()
    const body = await req.json()

    if (!body.workingHours || typeof body.workingHours !== "object") {
      return Response.json(
        { message: "Radno vreme mora biti objekat sa danima" },
        { status: 400 }
      )
    }

    const info = await Info.findOneAndUpdate({}, body, {
      new: true,
      upsert: true,
    })
    return Response.json(info)
  } catch (error) {
    console.error("PUT INFO error:", error)
    return Response.json(
      { message: "Greška pri ažuriranju informacija" },
      { status: 500 }
    )
  }
}