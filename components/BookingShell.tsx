import type { ReactNode } from "react"

// Zajednička pozadina za sve stranice rezervacije (nova rezervacija, moj termin...)
export default function BookingShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen p-4 xl:p-8 overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-br from-white via-gray-100 to-gray-200 dark:from-black dark:via-zinc-900 dark:to-black"
      />
      <div
        aria-hidden
        className="absolute -top-20 left-0 w-72 h-72 bg-pink-500/20 blur-3xl rounded-full"
      />
      <div
        aria-hidden
        className="absolute bottom-0 right-0 w-72 h-72 bg-orange-500/20 blur-3xl rounded-full"
      />

      <div className="relative z-10">{children}</div>
    </div>
  )
}