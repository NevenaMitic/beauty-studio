import mongoose from "mongoose"

// Schema za radno vreme po danima (0=nedelja, 1=ponedeljak,...)
const WorkingHoursSchema = new mongoose.Schema(
  {
    start: { type: String, required: true }, // npr. "10:00"
    end: { type: String, required: true },   // npr. "20:00"
  },
  { _id: false } // ne pravimo ID za svaki dan
)

const InfoSchema = new mongoose.Schema(
  {
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },

    // radno vreme kao objekat sa ključem = dan u nedelji
    workingHours: {
      type: Map,
      of: WorkingHoursSchema,
      required: true,
    },

    description: { type: String },
    image: { type: String, required: true },
  },
  { timestamps: true }
)

export default mongoose.models.Info || mongoose.model("Info", InfoSchema)