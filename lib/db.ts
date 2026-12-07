import mongoose from "mongoose"

const globalForMongoose = globalThis as unknown as {
  mongoosePromise?: Promise<typeof mongoose>
}

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return

  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL nije definisan")

  globalForMongoose.mongoosePromise ??= mongoose.connect(url)

  try {
    await globalForMongoose.mongoosePromise
  } finally {
    // posle uspeha ili greške, sledeći prekid veze sme ponovo da se poveže
    globalForMongoose.mongoosePromise = undefined
  }
}