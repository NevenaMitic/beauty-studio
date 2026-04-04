"use client"

import { useState, useEffect } from "react"

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../ui/select"

import { Pencil } from "lucide-react"

import { Service, Category, ServiceForm } from "@/types"
import UploadImage from "./UploadImage"
import { toast } from "sonner"

type Props = {
  service?: Service
  onSave: () => void
}

const defaultForm: ServiceForm = {
  name: "",
  price: 0,
  duration: 0,
  category: "",
  status: "active",
  image: "",
  discount: 0
}

export default function ServicesDialog({ service, onSave }: Props) {

  const [open, setOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [form, setForm] = useState<ServiceForm>(defaultForm)
  const [loading, setLoading] = useState(false)

  // populate form when editing
  useEffect(() => {

    if (!service) {
      setForm(defaultForm)
      return
    }

    let categoryId = ""

    if (typeof service.category === "string") {
      categoryId = service.category
    }

    if (typeof service.category === "object" && service.category) {
      categoryId = service.category._id
    }

    setForm({
      ...service,
      category: categoryId
    })

  }, [service])

  // fetch categories
  useEffect(() => {

    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories")
        const data = await res.json()
        setCategories(data)
      } catch {
        toast.error("Greška pri učitavanju kategorija")
      }
    }

    fetchCategories()

  }, [])

  const handleChange = (
    field: keyof ServiceForm,
    value: string | number | boolean
  ) => {

    if (field === "status") {
      setForm(prev => ({
        ...prev,
        status: value ? "active" : "inactive"
      }))
      return
    }

    setForm(prev => ({
      ...prev,
      [field]: value
    }))

  }

  const handleSubmit = async () => {

    if (loading) return

    if (!form.name || !form.category || !form.image || !form.price || !form.duration) {
      toast.error("Molimo popunite sva obavezna polja")
      return
    }

    const method = form._id ? "PUT" : "POST"
    const url = form._id
      ? `/api/services/${form._id}`
      : "/api/services"

    try {

      setLoading(true)

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      })

      const data = await res.json()

      if (!res.ok) {

        if (data?.error?.issues?.length) {
          toast.error(data.error.issues[0].message)
        } else if (data?.error?.message) {
          toast.error(data.error.message)
        } else {
          toast.error("Greška pri čuvanju")
        }

        return
      }

      toast.success(service ? "Usluga izmenjena" : "Usluga kreirana")

      onSave()
      setOpen(false)
      setForm(defaultForm)

    } catch (error) {

      console.error(error)
      toast.error("Greška pri komunikaciji sa serverom")

    } finally {

      setLoading(false)

    }

  }

  return (

    <Dialog open={open} onOpenChange={setOpen}>

      <DialogTrigger asChild>
        <Button
          variant={service ? "outline" : "secondary"}
          className="text-black dark:text-white"
          size={service ? "icon" : "default"}
        >
          {service ? <Pencil size={16} /> : "Dodaj uslugu"}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">

        <DialogHeader>
          <DialogTitle>
            {service ? "Izmeni uslugu" : "Kreiraj novu uslugu"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">

          <div className="flex items-center justify-between gap-6">
            <p>Naziv usluge *</p>
            <Input
              placeholder="Manikir"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="flex-1 max-w-xs"
            />
          </div>

          <div className="flex items-center justify-between gap-6">
            <p>Cena *</p>
            <Input
              type="number"
              min={0}
              value={form.price}
              onChange={(e) =>
                handleChange("price", Number(e.target.value))
              }
              className="flex-1 max-w-xs"
            />
          </div>

          <div className="flex items-center justify-between gap-6">
            <p>Popust</p>
            <Input
              type="number"
              min={0}
              max={100}
              value={form.discount}
              onChange={(e) =>
                handleChange("discount", Number(e.target.value))
              }
              className="flex-1 max-w-xs"
            />
          </div>

          <div className="flex items-center justify-between gap-6">
            <p>Trajanje (min) *</p>
            <Input
              type="number"
              min={5}
              value={form.duration}
              onChange={(e) =>
                handleChange("duration", Number(e.target.value))
              }
              className="flex-1 max-w-xs"
            />
          </div>

          <div className="flex items-center justify-between gap-6">

            <p>Kategorija *</p>

            <Select
              value={form.category as string}
              onValueChange={(value) => handleChange("category", value)}
            >

              <SelectTrigger className="flex-1 max-w-xs">
                <SelectValue placeholder="Izaberi kategoriju" />
              </SelectTrigger>

              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat._id} value={cat._id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>

            </Select>

          </div>

          {!form.category && (
            <p className="text-xs text-red-500">
              Ova usluga nema kategoriju. Izaberite novu kategoriju.
            </p>
          )}
          <UploadImage
            multiple={false}
            onUpload={(url) => {
              if (!url) return
              const imageUrl = Array.isArray(url) ? url[0] : url
              handleChange("image", imageUrl)
            }}
          />

          <div className="flex items-center gap-3 text-black dark:text-white">

            <Checkbox
              checked={form.status === "active"}
              onCheckedChange={(checked) =>
                handleChange("status", !!checked)
              }
            />

            Aktivna usluga

          </div>

        </div>

        <DialogFooter>

          <Button onClick={handleSubmit} disabled={loading}  className="text-black dark:text-white">
            {loading
              ? "Čuvanje..."
              : service
                ? "Sačuvaj izmene"
                : "Kreiraj uslugu"}
          </Button>

        </DialogFooter>

      </DialogContent>

    </Dialog>
  )
}