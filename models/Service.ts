import mongoose from "mongoose"

const ServiceSchema = new mongoose.Schema(
  {
    name: String,
    price: Number,
    duration: Number,

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category"
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    },

    image: String,
    discount: Number
  },
  { timestamps: true }
)

export default mongoose.models.Service ||
mongoose.model("Service", ServiceSchema)