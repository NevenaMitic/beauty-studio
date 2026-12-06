
import { NextResponse } from "next/server"
import mongoose from "mongoose"
import { connectDB } from "@/lib/db"
import ToDo from "@/models/ToDo"
import { requireAdmin, forbidden } from "@/lib/Auth"
import { isDateString } from "@/lib/time"

const serverError = () =>
  NextResponse.json({ error: "Greška na serveru" }, { status: 500 })

// GET (po datumu)
export async function GET(req: Request) {
  if (!(await requireAdmin())) return forbidden()

  const date = new URL(req.url).searchParams.get("date")
  if (!isDateString(date)) {
    return NextResponse.json({ error: "Neispravan datum" }, { status: 400 })
  }

  try {
    await connectDB()
    const todos = await ToDo.find({ date }).sort({ createdAt: -1 })
    return NextResponse.json(todos)
  } catch (error) {
    console.error("GET todos error:", error)
    return serverError()
  }
}

// CREATE
export async function POST(req: Request) {
  if (!(await requireAdmin())) return forbidden()

  try {
    await connectDB()

    const body = await req.json()
    if (!body || typeof body !== "object" || !isDateString(body.date)) {
      return NextResponse.json({ error: "Neispravni podaci" }, { status: 400 })
    }

    const todo = await ToDo.create(body)
    return NextResponse.json(todo, { status: 201 })
  } catch (error) {
    console.error("POST todo error:", error)
    return serverError()
  }
}

// UPDATE (toggle)
export async function PATCH(req: Request) {
  if (!(await requireAdmin())) return forbidden()

  try {
    await connectDB()

    const { id, completed } = await req.json()
    if (!mongoose.isValidObjectId(id) || typeof completed !== "boolean") {
      return NextResponse.json({ error: "Neispravni podaci" }, { status: 400 })
    }

    const updated = await ToDo.findByIdAndUpdate(
      id,
      { completed },
      { new: true }
    )

    if (!updated) {
      return NextResponse.json({ error: "Stavka ne postoji" }, { status: 404 })
    }
    return NextResponse.json(updated)
  } catch (error) {
    console.error("PATCH todo error:", error)
    return serverError()
  }
}