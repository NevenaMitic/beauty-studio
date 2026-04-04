"use client"

import { Service } from "@/types"

type Props = {
  services: Service[]
  onNext: () => void
}

export default function SelectedServicesBar({ services, onNext }: Props) {
  console.log("SELECTED SERVICES:", services)

  if (services.length === 0) return null

  const total = services.reduce((sum, s) => {
    const price = s.discount
      ? s.price - (s.price * s.discount) / 100
      : s.price

    return sum + price
  }, 0)

  return (
    <div className="fixed bottom-0 left-0 w-full pb-6 
  bg-white/70 dark:bg-black/70 border-t p-4 xl:px-24 flex items-center justify-between z-50 shadow-lg">

      <div>
        <p className="text-sm text-muted-foreground">
          Izabrali ste {services.length} / 5 usluga
        </p>

        <p className="font-semibold text-lg">
          {total} RSD
        </p>
      </div>

      <button
        onClick={onNext}
        className="bg-primary-foreground hover:bg-primary transition text-white px-6 py-2 rounded-md"
      >
        Izaberite vreme
      </button>

    </div>
  )
}