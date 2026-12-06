import { auth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// ADMIN_USER_IDS=user_abc123,user_def456  (Clerk dashboard -> Users -> User ID)
export async function requireAdmin() {
  const { userId } = await auth()
  const admins = (process.env.ADMIN_USER_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)

  if (!userId || !admins.includes(userId)) return null
  return userId
}

export const forbidden = () =>
  NextResponse.json({ error: "Zabranjen pristup" }, { status: 403 })