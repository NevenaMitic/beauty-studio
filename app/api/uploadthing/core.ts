import { createUploadthing, type FileRouter } from "uploadthing/next"
import { UploadThingError } from "uploadthing/server"
import { requireAdmin } from "@/lib/Auth"

const f = createUploadthing()

export const ourFileRouter = {
  imageUploader: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 10,
    },
  })
    // Pre svakog otpremanja: samo admin sme da otprema fajlove
    .middleware(async () => {
      const userId = await requireAdmin()
      if (!userId) throw new UploadThingError("Zabranjen pristup")
      return { userId }
    })
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl }
    }),
} satisfies FileRouter

export type OurFileRouter = typeof ourFileRouter