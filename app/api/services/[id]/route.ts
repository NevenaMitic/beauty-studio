// app/api/services/[id]/route.ts  (samo admin)
import { NextResponse } from "next/server"
import mongoose from "mongoose"
import Service from "@/models/Service"
import { ServiceSchema } from "@/lib/validations/service"
import { connectDB } from "@/lib/db"
import { forbidden, requireAdmin } from "@/lib/Auth"


type Ctx = { params: Promise<{ id: string }> }

const badId = () =>
  NextResponse.json({ error: { message: "Neispravan ID" } }, { status: 400 })

const notFound = () =>
  NextResponse.json({ error: { message: "Usluga ne postoji" } }, { status: 404 })

const serverError = () =>
  NextResponse.json(
    { error: { message: "Greška na serveru" } },
    { status: 500 }
  )

export async function PUT(req: Request, context: Ctx) {
  if (!(await requireAdmin())) return forbidden()

  const { id } = await context.params
  if (!mongoose.isValidObjectId(id)) return badId()

  try {
    await connectDB()

    const parsed = ServiceSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error }, { status: 400 })
    }

    const updated = await Service.findByIdAndUpdate(id, parsed.data, {
      returnDocument: "after",
    })

    return updated ? NextResponse.json(updated) : notFound()
  } catch (error) {
    console.error("PUT service error:", error)
    return serverError()
  }
}

export async function DELETE(_req: Request, context: Ctx) {
  if (!(await requireAdmin())) return forbidden()

  const { id } = await context.params
  if (!mongoose.isValidObjectId(id)) return badId()

  try {
    await connectDB()

    const deleted = await Service.findByIdAndDelete(id)
    return deleted ? NextResponse.json({ success: true }) : notFound()
  } catch (error) {
    console.error("DELETE service error:", error)
    return serverError()
  }
}