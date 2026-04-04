import { z } from "zod"

export const ServiceSchema = z.object({
  name: z.string().min(2, "Naziv usluge je obavezan").max(50, "Naziv usluge ne može biti duži od 50 karaktera"),
  price: z.coerce.number().min(1, "Cena mora biti pozitivna"),
  duration: z.coerce.number().min(5, "Trajanje mora biti  minimum 5 minuta"),
  category: z.string().min(1, "Kategorija je obavezna"),
  status: z.enum(["active", "inactive"], "Status je obavezan"),
  image: z.string().min(1, "Slika je obavezna"),
  discount: z.coerce.number().optional()
})

export type ServiceInput = z.infer<typeof ServiceSchema>