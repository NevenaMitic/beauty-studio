// app/api/services/route.ts
import { NextResponse } from "next/server"
import mongoose from "mongoose"
import Service from "@/models/Service"
import { ServiceSchema } from "@/lib/validations/service"
import { connectDB } from "@/lib/db"
import { forbidden, requireAdmin } from "@/lib/Auth"


// CREATE (samo admin)
export async function POST(req: Request) {
  if (!(await requireAdmin())) return forbidden()

  try {
    await connectDB()

    const parsed = ServiceSchema.safeParse(await req.json())

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error }, { status: 400 })
    }

    const created = await Service.create(parsed.data)
    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    console.error("POST service error:", error)
    return NextResponse.json(
      { error: { message: "Greška na serveru" } },
      { status: 500 }
    )
  }
}

// LISTA (javno, sajt je prikazuje svima)
export async function GET(req: Request) {
  try {
    await connectDB()

    const category = new URL(req.url).searchParams.get("category")

    if (category && !mongoose.isValidObjectId(category)) {
      return NextResponse.json(
        { error: { message: "Neispravna kategorija" } },
        { status: 400 }
      )
    }

    const services = await Service.find(category ? { category } : {}).populate(
      "category"
    )

    return NextResponse.json(services)
  } catch (error) {
    console.error("GET services error:", error)
    return NextResponse.json(
      { error: { message: "Greška na serveru" } },
      { status: 500 }
    )
  }
}