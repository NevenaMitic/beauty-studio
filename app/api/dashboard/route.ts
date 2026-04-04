import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Appointment from "@/models/Appointment";
import Service from "@/models/Service";

export async function GET() {
  try {
    await connectDB();

    if (!Service) {
      throw new Error("Service model nije učitan");
    }

    //  STATUS STATISTIKA
    const statusStats = await Appointment.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    // NAJPOPULARNIJE USLUGE
    const popularServices = await Appointment.aggregate([
      { $unwind: "$services" },
      {
        $group: {
          _id: "$services",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },

      {
        $lookup: {
          from: "services", // mora biti ime kolekcije u bazi (lowercase plural)
          localField: "_id",
          foreignField: "_id",
          as: "service",
        },
      },

      { $unwind: "$service" },

      // vrati samo šta treba (čisti podatke)
      {
        $project: {
          _id: 1,
          count: 1,
          "service.name": 1,
          "service.image": 1,
        },
      },
    ]);

    //  POSLEDNJI TERMINI
    const latestAppointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({
        path: "services",
        model: Service, 
      })
      .lean();

      //Termini po danima - BARCHART
    const appointmentsByDay = await Appointment.aggregate([
  {
    $group: {
      _id: { $dayOfWeek: "$createdAt" }, // 1 = Nedelja
      count: { $sum: 1 },
    },
  },
  { $sort: { _id: 1 } },
]);

// Prihod - LINECHART
const revenueByMonth = await Appointment.aggregate([
  {
    $group: {
      _id: { $month: "$createdAt" },
      revenue: { $sum: "$totalPrice" }, 
    },
  },
  { $sort: { _id: 1 } },
]);


    return NextResponse.json({
      statusStats,
      popularServices,
      latestAppointments,
      appointmentsByDay,
      revenueByMonth
    });
  } catch (error) {
    console.error("DASHBOARD API ERROR:", error);

    return NextResponse.json(
      {
        error: "Greška na serveru",
        details: error instanceof Error ? error.message : "Nepoznata greška",
      },
      { status: 500 }
    );
  }
}