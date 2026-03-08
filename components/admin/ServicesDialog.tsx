"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Service } from "@/types"
import { Pencil } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Checkbox } from "@/components/ui/checkbox"

const categories = ["Kosa", "Nokti", "Lice", "Masaža"]

type ServiceForm = Omit<Service, "id"> & { id?: string }

type Props = {
    service?: ServiceForm
    onSave: (service: ServiceForm) => void
}

export default function ServicesDialog({ service, onSave }: Props) {
    const [open, setOpen] = useState(false)
    const [form, setForm] = useState<ServiceForm>({
        id: service?.id,
        name: service?.name || "",
        price: service?.price || 100,
        duration: service?.duration || 10,
        category: service?.category || "",
        status: service?.status || "active",
        image: service?.image || ""
    })

    useEffect(() => {
        if (service) {
            setForm({ ...service })
        }
    }, [service])

    const handleChange = (field: keyof ServiceForm, value: string | number | boolean) => {
        if (field === "status") {
            setForm((prev) => ({ ...prev, status: value ? "active" : "inactive" }))
        } else {
            setForm((prev) => ({ ...prev, [field]: value }))
        }
    }

    const handleSubmit = () => {
        onSave(form)
        setOpen(false)
        setForm({
            id: undefined,
            name: "",
            price: 0,
            duration: 0,
            category: "",
            status: "active",
            image: ""
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant={service ? "outline" : "secondary"} size={service ? "icon" : "default"}>
                    {service ? <Pencil /> : "Dodaj uslugu"}
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{service ? "Izmeni uslugu" : "Kreiraj novu uslugu"}</DialogTitle>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    {/* Naziv usluge */}
                    <div className="flex flex-row items-center gap-6 justify-between">
                        <p className="text-base">Naziv usluge:</p>
                        <Input
                            placeholder="Manikir"
                            value={form.name}
                            onChange={(e) => handleChange("name", e.target.value)}
                            className="flex-1 max-w-xs"
                        />
                    </div>

                    {/* Cena */}
                    <div className="flex flex-row items-center gap-6 justify-between">
                        <p className="text-base">Cena:</p>
                        <Input
                            placeholder="1000 RSD"
                            value={form.price}
                            onChange={(e) => handleChange("price", e.target.value)}
                            className="flex-1 max-w-xs"
                        />
                    </div>

                    {/* Vreme trajanja */}
                    <div className="flex flex-row items-center gap-6 justify-between">
                        <p className="text-base">Vreme trajanja:</p>
                        <Input
                            placeholder="30 min"
                            value={form.duration}
                            onChange={(e) => handleChange("duration", e.target.value)}
                            className="flex-1 max-w-xs"
                        />
                    </div>

                    {/* Kategorija */}
                    <div className="flex flex-row items-center gap-6 justify-between">
                        <p className="text-base">Kategorija:</p>
                        <Select value={form.category} onValueChange={(value) => handleChange("category", value)}>
                            <SelectTrigger className="flex-1 max-w-xs">
                                <SelectValue placeholder="Izaberi kategoriju" />
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map((cat) => (
                                    <SelectItem key={cat} value={cat}>
                                        {cat}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* URL slike */}
                    <div className="flex flex-row items-center gap-6 justify-between">
                        <p className="text-base">URL slike:</p>
                        <Input
                            placeholder="https://..."
                            value={form.image}
                            onChange={(e) => handleChange("image", e.target.value)}
                            className="flex-1 max-w-xs"
                        />
                    </div>

                    {/* Status */}
                    <div className="flex flex-row items-center gap-6 justify-between">
                        <p className="text-base">Aktivna usluga:</p>
                        <Checkbox
                            checked={form.status === "active"}
                            onCheckedChange={(checked) => handleChange("status", checked as boolean)}
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button onClick={handleSubmit}>
                        {service ? "Sačuvaj izmene" : "Kreiraj uslugu"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}