"use client"

import Image from "next/image"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Service } from "@/types"
import { Input } from "./ui/input"

type Props = {
  services: Service[]
  onSelect: (service: Service) => void
  selectedServices: Service[]
}

export default function ServiceList({
  services,
  onSelect,
  selectedServices
}: Props) {
  const [search, setSearch] = useState("")

  const filtered = services.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-4xl mx-auto p-4">

      {/* SEARCH */}
      <div className="mb-3 shadow-xl">
        <Input
          placeholder="Pretraži usluge..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* LIST */}
      <div className="divide-y rounded-xl border overflow-hidden">

        {filtered.map((s) => {
          const isActive = s.status === "active"

          const isSelected = selectedServices.some(
            (sel) => sel._id === s._id
          )

          const finalPrice = s.discount
            ? s.price - (s.price * s.discount) / 100
            : s.price

          return (
            <div
              key={s._id}
              onClick={() => isActive && onSelect(s)}
              className={`
                flex gap-3 p-3 transition
                ${isActive ? "cursor-pointer" : "opacity-50 cursor-not-allowed"}
                ${isSelected ? "border-l-4 border-primary bg-muted/40" : "hover:bg-muted"}
              `}
            >
              {/* IMAGE */}
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border shrink-0">
                <Image
                  src={s.image}
                  alt={s.name}
                  fill
                  className="object-cover"
                />
              </div>

              {/* CONTENT */}
              <div className="flex-1 flex flex-col justify-between">

                {/* NAME */}
                <h3 className="font-medium text-sm sm:text-base leading-tight">
                  {s.name}
                </h3>

                {/* BOTTOM ROW */}
                <div className="flex items-center justify-between mt-1">

                  {/* LEFT: duration + badge */}
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                    <span>{s.duration} min</span>

                    {!isActive && (
                      <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                        Nije dostupno
                      </Badge>
                    )}
                  </div>

                  {/* RIGHT: price */}
                  <div className="text-right">
                    {s.discount ? (
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] md:text-sm line-through text-gray-400">
                          {s.price} RSD
                        </span>
                        <span className="font-semibold text-emerald-500 text-sm md:text-base">
                          {finalPrice} RSD
                        </span>
                      </div>
                    ) : (
                      <span className="font-semibold text-sm md:text-base">
                        {s.price} RSD
                      </span>
                    )}
                  </div>

                </div>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div className="p-6 text-center text-sm text-muted-foreground">
            Nema pronađenih usluga.
          </div>
        )}

      </div>
    </div>
  )
}