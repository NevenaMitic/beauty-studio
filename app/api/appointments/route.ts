import { NextResponse } from "next/server"
import nodemailer from "nodemailer"

import Appointment from "@/models/Appointment"
import Service from "@/models/Service"
import { connectDB } from "@/lib/db"
import { appointmentEmailTemplate } from "@/lib/email/appointmentStatusEmail"

//  TYPE SAFE STATUS
type Status = "pending" | "approved" | "rejected" | "cancelled"

//  MAIL
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER!,
    pass: process.env.EMAIL_PASS!,
  },
})

//  CREATE
export async function POST(req: Request) {
  try {
    await connectDB()

    const body = await req.json()
    const { name, phone, email, date, time, services } = body

    if (!name || !phone || !date || !time || !services?.length) {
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
      (sum, s) => sum + (s.duration || 0),
      0
    )

    //  FIX
    const start = new Date(`${date}T${time}`)
    const end = new Date(start.getTime() + totalDuration * 60000)

    const existing = await Appointment.find({ date })

    const hasConflict = existing.some((a) => {
      const aStart = new Date(`${a.date}T${a.time}`)
      const aEnd = new Date(
        aStart.getTime() + ((a.totalDuration || 30) * 60000)
      )

      return start < aEnd && end > aStart
    })

    if (hasConflict) {
      return NextResponse.json(
        { error: "Termin zauzet" },
        { status: 400 }
      )
    }

    const appointment = await Appointment.create({
      name,
      phone,
      email,
      date,
      time,
      services,
      totalDuration,
      totalPrice,
      status: "pending",
    })

    return NextResponse.json(appointment)
  } catch (error) {
    console.error("POST ERROR:", error)

    return NextResponse.json(
      { error: "Greška servera" },
      { status: 500 }
    )
  }
}

// GET ALL
export async function GET() {
  try {
    await connectDB()

    const appointments = await Appointment.find()
      .populate("services")
      .sort({ date: 1, time: 1 })

    return NextResponse.json(appointments)
  } catch (error) {
    console.error("GET ERROR:", error)

    return NextResponse.json(
      { error: "Greška servera" },
      { status: 500 }
    )
  }
}

// UPDATE STATUS
export async function PATCH(req: Request) {
  try {
    await connectDB()

    const body = await req.json()
    const { id, status }: { id: string; status: Status } = body

    const validStatuses: Status[] = [
      "pending",
      "approved",
      "rejected",
      "cancelled",
    ]

    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Nevažeći status" },
        { status: 400 }
      )
    }

    const existing = await Appointment.findById(id)

    if (!existing) {
      return NextResponse.json(
        { error: "Termin ne postoji" },
        { status: 404 }
      )
    }

    const updated = await Appointment.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    )

    // EMAIL
    if (updated?.email && existing.status !== status) {
      await transporter.sendMail({
        from: `"LEYLUNA Beauty Studio" <${process.env.EMAIL_USER}>`,
        to: updated.email,
        subject: "Status vašeg termina",
        html: appointmentEmailTemplate({
          name: updated.name,
          date: updated.date,
          time: updated.time,
          status,
        }),
      })
    }

    return NextResponse.json(updated)
  } catch (error) {
    console.error("PATCH ERROR:", error)

    return NextResponse.json(
      { error: "Greška servera" },
      { status: 500 }
    )
  }
}