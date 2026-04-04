import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import ToDo from "@/models/ToDo";

// GET (po datumu)
export async function GET(req: Request) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");

  const todos = await ToDo.find({ date }).sort({ createdAt: -1 });

  return NextResponse.json(todos);
}

// CREATE
export async function POST(req: Request) {
  await connectDB();

  const body = await req.json();

  const todo = await ToDo.create(body);

  return NextResponse.json(todo);
}

// UPDATE (toggle)
export async function PATCH(req: Request) {
  await connectDB();

  const { id, completed } = await req.json();

  const updated = await ToDo.findByIdAndUpdate(
    id,
    { completed },
    { new: true }
  );

  return NextResponse.json(updated);
}