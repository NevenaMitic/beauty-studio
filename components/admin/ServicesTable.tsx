"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { X } from "lucide-react"
import Image from "next/image"
import ServicesDialog from "./ServicesDialog"
import { Service } from "@/types"

const initialServices: Service[] = [
  {
    id: "1",
    name: "Šišanje",
    price: 1200,
    duration: 30,
    category: "Kosa",
    status: "active",
    image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f"
  },
  {
    id: "2",
    name: "Feniranje",
    price: 900,
    duration: 25,
    category: "Kosa",
    status: "active",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035"
  },
  {
    id: "3",
    name: "Gel lak",
    price: 1800,
    duration: 60,
    category: "Nokti",
    status: "active",
    image: "https://images.unsplash.com/photo-1604654894610-df63bc536371"
  },
  {
    id: "4",
    name: "Manikir",
    price: 1500,
    duration: 45,
    category: "Nokti",
    status: "inactive",
    image: "https://images.unsplash.com/photo-1607779097040-26e80aa78e66"
  }
]

export default function ServicesTable() {
  const [services, setServices] = useState<Service[]>(initialServices)
  const [search, setSearch] = useState("")

  const filtered = services.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  )

  const grouped = filtered.reduce((acc, service) => {
    if (!acc[service.category]) acc[service.category] = []
    acc[service.category].push(service)
    return acc
  }, {} as Record<string, Service[]>)

  const handleSave = (service: Omit<Service, "id"> & { id?: string }) => {
    setServices((prev) => {
      if (service.id) {
        return prev.map((s) => (s.id === service.id ? { ...service, id: s.id } : s))
      }
      return [...prev, { ...service, id: Date.now().toString() }]
    })
  }

  const handleDelete = (id: string) => {
    setServices((prev) => prev.filter((s) => s.id !== id))
  }

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center gap-2">
        <Input
          placeholder="Pretraži usluge..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />

        {/* Dialog za kreiranje */}
        <ServicesDialog onSave={handleSave} />
      </div>

      <div className="border rounded-xl overflow-hidden p-2">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kategorija</TableHead>
              <TableHead>Naziv</TableHead>
              <TableHead>Cena</TableHead>
              <TableHead>Trajanje</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  Nema kreiranih usluga. Kliknite na "Dodaj uslugu".
                </TableCell>
              </TableRow>
            )}

            {Object.entries(grouped).map(([category, items]) => (
              <React.Fragment key={category}>
                <TableRow>
                  <TableCell colSpan={6} className="font-semibold bg-primary-foreground">
                    {category}
                  </TableCell>
                </TableRow>

                {items.map((service) => (
                  <TableRow key={service.id}>
                    <TableCell>
                      <div className="relative w-12 h-12 rounded-md overflow-hidden">
                        <Image src={service.image} alt={service.name} fill className="object-cover" />
                      </div>
                    </TableCell>

                    <TableCell>{service.name}</TableCell>
                    <TableCell>{service.price} RSD</TableCell>
                    <TableCell>{service.duration} min</TableCell>
                    <TableCell>
                      {service.status === "active" ? <Badge>Aktivno</Badge> : <Badge variant="secondary">Neaktivno</Badge>}
                    </TableCell>

                    <TableCell className="flex justify-end gap-2">
                      {/* Dialog za edit */}
                      <ServicesDialog service={service} onSave={handleSave} />

                      <Button variant="destructive" size="icon" onClick={() => handleDelete(service.id)}>
                        <X size={16} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}