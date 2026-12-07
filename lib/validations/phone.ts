// lib/validations/phone.ts
import { z } from "zod"

// uklanja razmake, crtice, kose crte, tačke i zagrade
export const cleanPhone = (value: string) =>
  value.replace(/[\s\-/.()]/g, "").replace(/^00/, "+")

// 06x... | +3816x... | strani broj sa +
const PHONE_REGEX = /^(06\d{7,8}|\+3816\d{7,8}|\+(?!381)[1-9]\d{7,14})$/

export const phoneSchema = z
  .string()
  .refine(
    (value) => PHONE_REGEX.test(cleanPhone(value)),
    "Unesite broj mobilnog, npr. 064 123 4567"
  )