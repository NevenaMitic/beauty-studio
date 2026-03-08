"use client"

import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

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



const CategoryFormSchema = z.object({
  title: z.string().min(1, "Naziv kategorije je obavezan").max(20),
  description: z
    .string()
    .min(2, "Opis kategorije je obavezan")
    .max(500)
    .trim(),
  image: z.string(),
})

function CategoryForm() {
  const form = useForm<z.infer<typeof CategoryFormSchema>>({
    resolver: zodResolver(CategoryFormSchema),
    defaultValues: {
      title: "",
      description: "",
      image: "",
    },
  })

  const onSubmit = async (values: z.infer<typeof CategoryFormSchema>) => {
    console.log(values)
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Kategorija</CardTitle>
        <CardDescription>
          Dodajte novu kategoriju ili izmenite postojeću.
        </CardDescription>
      </CardHeader>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col flex-1"
        >
          <CardContent className="flex flex-col justify-between flex-1 space-y-6">

            {/* NAZIV */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Naziv</FormLabel>
                  <FormControl>
                    <Input placeholder="npr. Frizerske usluge" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* OPIS */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Opis</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Opis kategorije" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* SLIKA */}
            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slika</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        field.onChange(e.target.files?.[0]?.name || "")
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <p className="text-xs text-muted-foreground mt-4">
              Napomena: Svaka kartica predstavlja kategoriju za usluge (npr.
              “Kosa”, “Nokti”). Sve izmene u ovoj formi – naziv, opis ili slika –
              automatski se ažuriraju na sajtu i utiču na sve usluge povezane sa
              ovom kategorijom.
            </p>

          </CardContent>

          <CardFooter>
            <Button type="submit" className="w-full">
              Sačuvaj kategoriju
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  )
}

export default CategoryForm