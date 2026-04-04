import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import Appointment from "@/models/Appointment"
import Service from "@/models/Service"

//  GET
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()

    const { id } = await params

    if (!id) {
      return NextResponse.json({ error: "ID nedostaje" }, { status: 400 })
    }

    const appointment = await Appointment.findById(id).populate("services")

    if (!appointment) {
      return NextResponse.json(
        { error: "Termin ne postoji" },
        { status: 404 }
      )
    }

    return NextResponse.json(appointment)

  } catch (err) {
    console.error("GET ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}

// DELETE
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()

    const { id } = await params

    const appointment = await Appointment.findByIdAndDelete(id)

    if (!appointment) {
      return NextResponse.json(
        { error: "Termin ne postoji" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true })

  } catch (err) {
    console.error("DELETE ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}

// PATCH
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()

    const { id } = await params
    const body = await req.json()

    const { date, time, services } = body

    if (!id || !date || !time || !services) {
      return NextResponse.json(
        { error: "Nedostaju podaci" },
        { status: 400 }
      )
    }

    const servicesFromDB = await Service.find({
      _id: { $in: services },
    })

    const totalPrice = servicesFromDB.reduce((sum, s) => {
      const finalPrice =
        s.discount && s.discount > 0
          ? s.price * (1 - s.discount / 100)
          : s.price

      return sum + finalPrice
    }, 0)

    const totalDuration = servicesFromDB.reduce(
      (sum, s) => sum + s.duration,
      0
    )

    const start = new Date(`${date}T${time}`)
    const end = new Date(start.getTime() + totalDuration * 60000)

    const existing = await Appointment.find({
      date,
      _id: { $ne: id }
    })

    const hasConflict = existing.some((a) => {
      const aStart = new Date(`${a.date}T${a.time}`)
      const aEnd = new Date(
        aStart.getTime() + (a.totalDuration || 30) * 60000
      )

      return start < aEnd && end > aStart
    })

    if (hasConflict) {
      return NextResponse.json(
        { error: "Termin zauzet" },
        { status: 400 }
      )
    }

    const updated = await Appointment.findByIdAndUpdate(
      id,
      {
        date,
        time,
        services,
        totalDuration,
        totalPrice,
        status: "pending"
      },
      { new: true }
    )

    return NextResponse.json(updated)

  } catch (err) {
    console.error("PATCH ERROR:", err)
    return NextResponse.json({ error: "Greška servera" }, { status: 500 })
  }
}