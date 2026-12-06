import mongoose from "mongoose"

const AppointmentSchema = new mongoose.Schema(
  {
    services: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required: true,
      },
    ],
    date: { type: String, required: true },
    time: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
    totalDuration: { type: Number },
    totalPrice: { type: Number, required: true },

    // pristup klijenta preko linka (čuva se samo hash tokena)
    manageTokenHash: { type: String, index: true, select: false },
    manageTokenExpiresAt: { type: Date },
    cancelledBy: { type: String, enum: ["client", "admin"] },
  },
  { timestamps: true }
)

AppointmentSchema.index({ date: 1, status: 1 })

export default mongoose.models.Appointment ||
  mongoose.model("Appointment", AppointmentSchema)