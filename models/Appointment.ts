import mongoose from "mongoose"

const AppointmentSchema = new mongoose.Schema(
  {
    services: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required: true
      }
    ],

    date: {
      type: String,
      required: true
    },

    time: {
      type: String,
      required: true
    },

    name: {
      type: String,
      required: true
    },

    phone: {
      type: String,
      required: true
    },

    email: {
      type: String
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending"
    },
    totalDuration: {
      type: Number
    },
    totalPrice: {
      type: Number,
      required: true
    }
  },
  { timestamps: true }
)

export default mongoose.models.Appointment ||
  mongoose.model("Appointment", AppointmentSchema)