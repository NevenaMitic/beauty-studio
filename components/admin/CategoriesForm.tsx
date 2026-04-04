"use client"

import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useState, useEffect } from "react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card"

import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

import {
  Field,
  FieldContent,
  FieldLabel,
  FieldError,
} from "@/components/ui/field"

import UploadImage from "./UploadImage"
import { Category } from "@/types"

const CategoryFormSchema = z.object({
  name: z.string().min(1, "Naziv kategorije je obavezan").max(20),
  description: z
    .string()
    .min(2, "Opis kategorije je obavezan")
    .max(500)
    .trim(),
  image: z.string().min(1, "Slika je obavezna"),
})

type FormValues = z.infer<typeof CategoryFormSchema>

interface CategoryFormProps {
  onCreated?: () => void
  category?: Category | null
}

function CategoryForm({ onCreated, category }: CategoryFormProps) {

  const [image, setImage] = useState<string | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(CategoryFormSchema),
    defaultValues: {
      name: "",
      description: "",
      image: "",
    },
  })

  // Popunjavanje forme kada se edituje kategorija
  useEffect(() => {

    if (category) {
      form.reset({
        name: category.name ?? "",
        description: category.description ?? "",
        image: category.image ?? "",
      })

      setImage(category.image ?? null)

    } else {
      form.reset({
        name: "",
        description: "",
        image: "",
      })

      setImage(null)
    }

  }, [category, form])

  const onSubmit = async (values: FormValues) => {

    const url = category
      ? `/api/categories/${category._id}`
      : "/api/categories"

    const method = category ? "PUT" : "POST"

    try {

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      })

      if (!res.ok) throw new Error()

      toast.success(
        category
          ? "Kategorija je uspešno izmenjena"
          : "Kategorija je uspešno kreirana"
      )

      form.reset()
      setImage(null)

      onCreated?.()

    } catch {
      toast.error("Došlo je do greške")
    }
  }

  return (
    <Card className="h-full flex flex-col shadow-xl">

      <CardHeader>
        <CardTitle>
          {category ? "Izmena kategorije" : "Nova kategorija"}
        </CardTitle>

        <CardDescription>
          Dodajte novu kategoriju ili izmenite postojeću.
        </CardDescription>
      </CardHeader>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col justify-between flex-1"
      >

        <CardContent className="space-y-6">

          {/* NAZIV */}
          <Field>
            <FieldLabel>Naziv</FieldLabel>

            <FieldContent>
              <Input
                placeholder="npr. Frizerske usluge"
                {...form.register("name")}
              />
            </FieldContent>

            <FieldError>
              {form.formState.errors.name?.message}
            </FieldError>
          </Field>

          {/* OPIS */}
          <Field>
            <FieldLabel>Opis</FieldLabel>

            <FieldContent>
              <Textarea
                placeholder="Opis kategorije"
                {...form.register("description")}
              />
            </FieldContent>

            <FieldError>
              {form.formState.errors.description?.message}
            </FieldError>
          </Field>

          {/* SLIKA */}
          <Field>
            <FieldLabel>Slika</FieldLabel>

            <FieldContent>
              <UploadImage
                onUpload={(url) => {

                  if (typeof url === "string") {
                    setImage(url)
                    form.setValue("image", url, {
                      shouldValidate: true,
                    })
                  }

                  if (url === null) {
                    setImage(null)
                    form.setValue("image", "", {
                      shouldValidate: true,
                    })
                  }

                }}
              />
            </FieldContent>

            <FieldError>
              {form.formState.errors.image?.message}
            </FieldError>
          </Field>

          <p className="text-xs text-muted-foreground pb-1">
            Napomena: Svaka kartica predstavlja kategoriju za usluge
            (npr. “Kosa”, “Nokti”). Sve izmene u ovoj formi – naziv,
            opis ili slika – automatski se ažuriraju na sajtu i utiču
            na sve usluge povezane sa ovom kategorijom.
          </p>

        </CardContent>

        <CardFooter>
          <Button type="submit" className="w-full bg-primary text-white dark:text-black border border-primary-foreground">
            {category ? "Sačuvaj izmene" : "Sačuvaj kategoriju"}
          </Button>
        </CardFooter>

      </form>

    </Card>
  )
}

export default CategoryForm