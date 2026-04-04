import { NextResponse } from "next/server"
import Service from "@/models/Service"
import { ServiceSchema } from "@/lib/validations/service"
import { connectDB } from "@/lib/db"
import mongoose from "mongoose"

export async function POST(req: Request) {
  await connectDB()

  try {
    const body = await req.json()

    const parsed = ServiceSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error },
        { status: 400 }
      )
    }

    const created = await Service.create(parsed.data)

    return NextResponse.json(created, { status: 201 })

  } catch (error) {
    return NextResponse.json(
      { error: { message: "Greška na serveru" } },
      { status: 500 }
    )
  }
}

export async function GET(req: Request) {
  await connectDB()

  const { searchParams } = new URL(req.url)
  const category = searchParams.get("category")

  let query = {}

  //  AKO POSTOJI CATEGORY → FILTER
  if (category) {
    query = {
      category: new mongoose.Types.ObjectId(category)
    }
  }

  const services = await Service
    .find(query)
    .populate("category")

  return NextResponse.json(services)
}