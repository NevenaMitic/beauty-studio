"use client"

import { ReactNode } from "react"

export default function BackgroundWrapper({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden">

      {/* 🔥 Base gradient */}
      <div className="absolute inset-0 bg-linear-to-br 
        from-white via-gray-100 to-gray-300 
        dark:from-black dark:via-zinc-900 dark:to-black" 
      />

      {/* 🔥 Light mode glow (jači) */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-pink-500/30 blur-3xl rounded-full" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-orange-500/30 blur-3xl rounded-full" />

      {/* 🔥 Extra highlight (light only feel) */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,200,150,0.25),transparent_60%)]" />

      {/* CONTENT */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}