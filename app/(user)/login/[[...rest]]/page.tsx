"use client"

import { SignIn } from "@clerk/nextjs"

export default function Page() {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">

      {/*SLIKA KAO POZADINA */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/login-bg.webp')" }}
      />

      {/* DARK + BLUR OVERLAY */}
      <div className="absolute inset-0 bg-black/40" />

      {/* CONTENT */}
      <div className="relative z-10 w-full max-w-5xl grid md:grid-cols-2 rounded-2xl overflow-hidden shadow-2xl">

        {/* TEKST LEVO */}
        <div className="hidden md:flex flex-col justify-center p-10 text-white space-y-4 bg-black/20 backdrop-blur-xs">
          <h1 className="text-4xl font-extralight uppercase">
            Admin Panel
          </h1>

          <p className="text-base text-white/20">
            Siguran pristup administrativnom panelu za upravljanje uslugama i rezervacijama.
          </p>
        </div>

        {/* FORMA DESNO */}
        <div className="flex items-center justify-center p-6 bg-black/50 dark:bg-black/20 backdrop-blur-xs">

          <div className="w-full max-w-md">

            <h2 className="text-2xl font-light mb-6 text-center md:hidden uppercase text-muted-foreground">
              Admin login
            </h2>

            <SignIn
              fallbackRedirectUrl="/admin"
              appearance={{
                elements: {
                  footerAction: { display: "none" },
                  card: "shadow-none border border-black/10 dark:border-white/10 bg-transparent",
                },
              }}
            />

          </div>
        </div>

      </div>
    </div>
  )
}