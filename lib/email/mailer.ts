import nodemailer from "nodemailer"

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER!,
    pass: process.env.EMAIL_PASS!, // Gmail "App password", ne obična lozinka
  },
})

export const siteUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"

export const ownerEmail = () =>
  process.env.OWNER_EMAIL ?? process.env.EMAIL_USER!

export const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

// Greška pri slanju mejla ne sme da obori zahtev koji je već uspeo
export async function sendMailSafe(opts: {
  to: string
  subject: string
  html: string
}) {
  try {
    await transporter.sendMail({
      from: `"LEYLUNA Beauty Studio" <${process.env.EMAIL_USER}>`,
      ...opts,
    })
    return true
  } catch (err) {
    console.error("MAIL ERROR:", err)
    return false
  }
}