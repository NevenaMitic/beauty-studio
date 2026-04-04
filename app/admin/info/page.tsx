"use client"

import { z } from "zod"
import Image from "next/image"
import { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { toast } from "sonner"

import UploadImage from "@/components/admin/UploadImage"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import LoadingSkeleton from "@/components/LoadingSkeleton"

const days = [
  { label: "Ponedeljak", value: "1" },
  { label: "Utorak", value: "2" },
  { label: "Sreda", value: "3" },
  { label: "Četvrtak", value: "4" },
  { label: "Petak", value: "5" },
  { label: "Subota", value: "6" },
  { label: "Nedelja", value: "0" },
]

// SCHEMA
const InfoFormSchema = z.object({
  address: z.string().min(1, "Adresa je obavezna").max(300),
  phone: z.string().min(1, "Telefon je obavezan"),
  email: z.string().min(1, "Email je obavezan"),
  description: z.string().optional(),
  image: z.string().min(1, "Slika je obavezna"),

  workingHours: z.record(
    z.string(),
    z.object({
      start: z.string().regex(/^\d{2}:\d{2}$/),
      end: z.string().regex(/^\d{2}:\d{2}$/),
    }).nullable()
  ),
})

type FormValues = z.infer<typeof InfoFormSchema>

function InfoPage() {
  const [image, setImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(InfoFormSchema),
    defaultValues: {
      address: "",
      phone: "",
      email: "",
      description: "",
      image: "",
      workingHours: {
        "1": { start: "10:00", end: "20:00" },
        "2": { start: "10:00", end: "20:00" },
        "3": { start: "10:00", end: "20:00" },
        "4": { start: "10:00", end: "20:00" },
        "5": { start: "10:00", end: "20:00" },
        "6": { start: "10:00", end: "18:00" },
        "0": null,
      },
    },
  })

  // FETCH
  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const res = await axios.get("/api/info")

        if (res.data) {
          form.reset(res.data)
          setImage(res.data.image)
        }
      } catch (error) {
        console.error("Fetch error:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchInfo()
  }, [form])

  // SUBMIT
  const onSubmit = async (values: FormValues) => {
    try {
      setSaving(true)
      await axios.put("/api/info", values)
      toast.success("Podaci su sačuvani")
    } catch (error) {
      console.error(error)
      toast.error("Greška pri čuvanju")
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-6"><LoadingSkeleton/></div>

  return (
    <form
      onSubmit={form.handleSubmit(
        onSubmit,
        (errors) => {
          console.log("FORM ERRORS:", errors)
          toast.error("Forma nije validna")
        }
      )}
      className="p-4 space-y-6"
    >

      {/* HEADER */}
      <div className="flex justify-between">
        <h1 className="text-2xl font-semibold">Informacije</h1>

        <Button type="submit" disabled={saving} className="text-black dark:text-white">
          {saving ? "Čuvanje..." : "Sačuvaj izmene"}
        </Button>
      </div>

      <Separator />

      {/* BANNER */}
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Banner</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {image && (
            <div className="relative w-full h-48 rounded-lg overflow-hidden border">
              <Image src={image} alt="Banner" fill className="object-cover" />
            </div>
          )}

          <UploadImage
            showPreview={false}
            onUpload={(url) => {
              setImage(url as string)
              form.setValue("image", url as string, { shouldValidate: true })
            }}
          />

          {form.formState.errors.image && (
            <p className="text-red-500 text-sm">
              {form.formState.errors.image.message}
            </p>
          )}

          <span className="text-xs text-muted-foreground">
            Za najbolji prikaz koristite sliku visoke rezolucije (1920x1080) sa jednostavnom ili zamućenom pozadinom.
          </span>
        </CardContent>
      </Card>

      {/* KONTAKT */}
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Kontakt</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <Textarea placeholder="Adresa" {...form.register("address")} />
          <Input placeholder="Telefon" {...form.register("phone")} />
          <Input placeholder="Email" {...form.register("email")} />

          {form.formState.errors.address && <p className="text-red-500 text-sm">{form.formState.errors.address.message}</p>}
          {form.formState.errors.phone && <p className="text-red-500 text-sm">{form.formState.errors.phone.message}</p>}
          {form.formState.errors.email && <p className="text-red-500 text-sm">{form.formState.errors.email.message}</p>}
        </CardContent>
      </Card>

      {/* RADNO VREME */}
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Radno vreme</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {days.map((day) => (
            <Controller
              key={day.value}
              name={`workingHours.${day.value}`}
              control={form.control}
              render={({ field }) => {
                const value = field.value

                return (
                  <div className="flex items-center gap-4">
                    <div className="w-15 md:w-32">{day.label}</div>

                    <input
                      type="checkbox"
                      className="accent-secondary"
                      checked={!!value}
                      onChange={(e) =>
                        field.onChange(
                          e.target.checked
                            ? { start: "10:00", end: "20:00" }
                            : null
                        )
                      }
                    />

                    {value && (
                      <>
                        <Input
                          type="time"
                          className="text-xs"
                          value={value.start}
                          onChange={(e) =>
                            field.onChange({
                              ...value,
                              start: e.target.value,
                            })
                          }
                        />

                        <Input
                          type="time"
                          className="text-xs"
                          value={value.end}
                          onChange={(e) =>
                            field.onChange({
                              ...value,
                              end: e.target.value,
                            })
                          }
                        />
                      </>
                    )}
                  </div>
                )
              }}
            />
          ))}
        </CardContent>
      </Card>

      {/* OPIS */}
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Opis</CardTitle>
        </CardHeader>

        <CardContent>
          <Textarea {...form.register("description")} />
        </CardContent>
      </Card>

    </form>
  )
}

export default InfoPage