import mongoose from "mongoose"

const CategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    image: {
      type: String,
      required: true
    },
    galleryImages: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
)

export default mongoose.models.Category ||
  mongoose.model("Category", CategorySchema)