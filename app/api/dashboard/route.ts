// app/api/dashboard/route.ts  (samo admin)
import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import Appointment from "@/models/Appointment"
import Service from "@/models/Service"
import { requireAdmin, forbidden } from "@/lib/Auth"

export async function GET() {
  // Ovde ima imena, telefona i mejlova klijenata, pa ovo sme samo admin
  if (!(await requireAdmin())) return forbidden()

  try {
    await connectDB()

    // STATUS STATISTIKA
    const statusStats = await Appointment.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ])

    // NAJPOPULARNIJE USLUGE
    const popularServices = await Appointment.aggregate([
      { $unwind: "$services" },
      { $group: { _id: "$services", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "services", // ime kolekcije u bazi
          localField: "_id",
          foreignField: "_id",
          as: "service",
        },
      },
      { $unwind: "$service" },
      {
        $project: {
          _id: 1,
          count: 1,
          "service.name": 1,
          "service.image": 1,
        },
      },
    ])

    // POSLEDNJI TERMINI
    const latestAppointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({ path: "services", model: Service })
      .lean()

    // TERMINI PO DANIMA (BARCHART)
    const appointmentsByDay = await Appointment.aggregate([
      { $group: { _id: { $dayOfWeek: "$createdAt" }, count: { $sum: 1 } } }, // 1 = Nedelja
      { $sort: { _id: 1 } },
    ])

    // PRIHOD (LINECHART): računaju se samo odobreni termini
    const revenueByMonth = await Appointment.aggregate([
      { $match: { status: "approved" } },
      { $group: { _id: { $month: "$createdAt" }, revenue: { $sum: "$totalPrice" } } },
      { $sort: { _id: 1 } },
    ])

    return NextResponse.json({
      statusStats,
      popularServices,
      latestAppointments,
      appointmentsByDay,
      revenueByMonth,
    })
  } catch (error) {
    console.error("DASHBOARD API ERROR:", error)

    // detalji greške ostaju u logu, ne šalju se u browser
    return NextResponse.json({ error: "Greška na serveru" }, { status: 500 })
  }
}