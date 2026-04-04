"use client"

import React, { useEffect, useState } from "react"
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
import Image from "next/image"
import ServicesDialog from "./ServicesDialog"
import { Service } from "@/types"
import { toast } from "sonner"
import DeleteButton from "../ui/delete-button"
import LoadingSkeleton from "../LoadingSkeleton"

export default function ServicesTable() {

  const [services, setServices] = useState<Service[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  const fetchServices = async () => {
    try {
      setLoading(true)

      const res = await fetch("/api/services")
      const data = await res.json()
      setServices(data)

    } catch (err) {
      console.error("Greška pri učitavanju usluga", err)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    fetchServices()
  }, [])

  const deleteService = async (id: string) => {

    const res = await fetch(`/api/services/${id}`, {
      method: "DELETE",
    })

    if (!res.ok) {
      toast.error("Greška pri brisanju usluge")
      return
    }
    toast.success("Usluga je uspesno obrisana!")

    await fetchServices()
  }

  const filtered = services.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  )

  // grupisanje po kategoriji
  const grouped = filtered.reduce((acc, service) => {

    const category =
      typeof service.category === "object" && service.category !== null
        ? service.category.name
        : "Ostalo" // fallback ako nema kategorije 

    if (!acc[category]) {
      acc[category] = []
    }

    acc[category].push(service)

    return acc

  }, {} as Record<string, Service[]>)

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center gap-2">

        <Input
          placeholder="Pretraži usluge..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-lg shadow-md"
        />

        <ServicesDialog onSave={fetchServices} />

      </div>

      <div className="border rounded-xl overflow-hidden p-4 shadow-xl">

        {loading ? (
          <LoadingSkeleton />
        ) : (

          <Table>

            <TableHeader>
              <TableRow>
                <TableHead>Kategorija</TableHead>
                <TableHead>Naziv</TableHead>
                <TableHead>Cena</TableHead>
                <TableHead>Popust</TableHead>
                <TableHead>Trajanje</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right"> </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>

              {Object.entries(grouped).map(([category, items]) => (

                <React.Fragment key={category}>

                  {/* red za kategoriju */}
                  <TableRow className="bg-muted">
                    <TableCell colSpan={7} className="font-semibold">
                      {category}
                    </TableCell>
                  </TableRow>

                  {items.map((service) => {

                    const finalPrice =
                      service.discount && service.discount > 0
                        ? service.price - (service.price * service.discount) / 100
                        : service.price

                    return (

                      <TableRow key={service._id}>

                        <TableCell>
                          <div className="relative w-12 h-12 rounded-md overflow-hidden">
                            <Image
                              src={service.image}
                              alt={service.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        </TableCell>

                        <TableCell>{service.name}</TableCell>

                        <TableCell>
                          {service.discount ? (
                            <div className="flex flex-col">
                              <span className="line-through text-muted-foreground text-sm">
                                {service.price} RSD
                              </span>
                              <span className="font-medium">
                                {finalPrice} RSD
                              </span>
                            </div>
                          ) : (
                            `${service.price} RSD`
                          )}
                        </TableCell>

                        <TableCell>
                          {service.discount ? (
                            <Badge variant="secondary" className="text-black dark:text-white">
                              -{service.discount}%
                            </Badge>
                          ) : (
                            " -"
                          )}
                        </TableCell>

                        <TableCell>{service.duration} min</TableCell>

                        <TableCell>
                          {service.status === "active"
                            ? <Badge variant="secondary" className="text-black dark:text-white">Aktivno</Badge>
                            : <Badge variant="outline" className="text-muted-foreground">Neaktivno</Badge>}
                        </TableCell>

                        <TableCell className="flex justify-end gap-2">

                          <ServicesDialog
                            service={service}
                            onSave={fetchServices}
                          />

                          <DeleteButton
                            onConfirm={() => deleteService(service._id)}
                            title={`Da li ste sigurni da želite obrisati uslugu "${service.name}"?`}
                            description="Ova usluga će biti trajno obrisana."
                          />

                        </TableCell>

                      </TableRow>

                    )

                  })}

                </React.Fragment>

              ))}

              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center">
                    Nema usluga
                  </TableCell>
                </TableRow>
              )}

            </TableBody>

          </Table>
        )}
      </div>

    </div>
  )
}