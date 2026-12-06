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
  selectedServices,
}: Props) {
  const [search, setSearch] = useState("")

  const query = search.trim().toLowerCase()
  const filtered = services.filter((s) =>
    s.name.toLowerCase().includes(query)
  )

  return (
    <div className="w-full">
      {/* SEARCH */}
      <div className="mb-3 shadow-xl">
        <Input
          placeholder="Pretraži usluge..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* LIST */}
      <div className="divide-y overflow-hidden rounded-xl border">
        {filtered.map((s) => {
          const isActive = s.status === "active"
          const isSelected = selectedServices.some((sel) => sel._id === s._id)

          const finalPrice = s.discount
            ? Math.round(s.price - (s.price * s.discount) / 100)
            : s.price

          return (
            <div
              key={s._id}
              role="button"
              tabIndex={isActive ? 0 : -1}
              aria-pressed={isSelected}
              aria-disabled={!isActive}
              onClick={() => isActive && onSelect(s)}
              onKeyDown={(e) => {
                if (isActive && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault()
                  onSelect(s)
                }
              }}
              className={`flex gap-3 border-l-4 p-3 transition ${
                isActive ? "cursor-pointer" : "cursor-not-allowed opacity-50"
              } ${
                isSelected
                  ? "border-primary bg-muted/40"
                  : "border-transparent hover:bg-muted"
              }`}
            >
              {/* IMAGE */}
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border sm:h-16 sm:w-16">
                <Image
                  src={s.image}
                  alt={s.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>

              {/* CONTENT */}
              <div className="flex flex-1 flex-col justify-between">
                <h3 className="text-sm font-medium leading-tight sm:text-base">
                  {s.name}
                </h3>

                <div className="mt-1 flex items-center justify-between">
                  {/* LEFT: duration + badge */}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
                    <span>{s.duration} min</span>

                    {!isActive && (
                      <Badge
                        variant="destructive"
                        className="px-1.5 py-0 text-[10px]"
                      >
                        Nije dostupno
                      </Badge>
                    )}
                  </div>

                  {/* RIGHT: cena */}
                  <div className="text-right">
                    {s.discount ? (
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] text-gray-400 line-through md:text-sm">
                          {s.price} RSD
                        </span>
                        <span className="text-sm font-semibold text-emerald-500 md:text-base">
                          {finalPrice} RSD
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm font-semibold md:text-base">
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