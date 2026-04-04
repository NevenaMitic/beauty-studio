import { NextResponse } from "next/server"
import Service from "@/models/Service"
import { ServiceSchema } from "@/lib/validations/service"
import { connectDB } from "@/lib/db"

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {

  const { id } = await context.params

  await connectDB()

  const body = await req.json()

  const parsed = ServiceSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error },
      { status: 400 }
    )
  }

  const updated = await Service.findByIdAndUpdate(
    id,
    parsed.data,
    { returnDocument: "after" }
  )

  return NextResponse.json(updated)
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {

  const { id } = await context.params

  await connectDB()

  await Service.findByIdAndDelete(id)

  return NextResponse.json({ success: true })
}

