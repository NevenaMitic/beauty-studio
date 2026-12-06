"use client"

import { Moon, Sun, Menu } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { useState, useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"

const navItems = [
  { title: "Početna", url: "/" },
  { title: "Galerija", url: "/gallery" },
  { title: "Usluge", url: "/services" },
  { title: "Kontakt", url: "/contact" },
]

// false na serveru i tokom hidratacije, true tek kad je komponenta u browseru
function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
}

export default function NavBar() {
  const { setTheme, resolvedTheme } = useTheme()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const mounted = useMounted()

  const isActive = (url: string) =>
    url === "/" ? pathname === "/" : pathname.startsWith(url)

  return (
    <header className="w-full sticky top-0 z-50 backdrop-blur-md bg-white/50 dark:bg-black/40 shadow-xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-16">

        {/* LOGO */}
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Logo"
            width={40}
            height={40}
            className="object-contain"
          />
          <span className="text-lg font-medium tracking-wide uppercase">
            LeyLuna Beauty
          </span>
        </Link>

        {/* DESKTOP */}
        <div className="hidden md:flex items-center gap-8">
          <nav className="flex items-center gap-6">
            {navItems.map((item) => {
              const active = isActive(item.url)

              return (
                <Link
                  key={item.title}
                  href={item.url}
                  className={`relative text-sm uppercase tracking-wide transition ${
                    active
                      ? "text-secondary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.title}
                  <span
                    className={`absolute left-0 -bottom-1 h-0.5 w-full bg-secondary transition-all ${
                      active ? "scale-100" : "scale-0"
                    }`}
                  />
                </Link>
              )
            })}
          </nav>

          {/* THEME */}
          <Button
            variant="outline"
            size="icon"
            aria-label="Promeni temu"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <Sun className="h-4 w-4 dark:hidden" />
            <Moon className="h-4 w-4 hidden dark:block" />
          </Button>
        </div>

        {/* MOBILE */}
        <div className="md:hidden">
          {mounted ? (
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Otvori meni">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>

              <SheetContent side="right" className="w-70 p-6 flex flex-col">
                <SheetHeader>
                  <SheetTitle className="text-base text-muted-foreground uppercase">
                    Meni
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Navigacija i podešavanje teme
                  </SheetDescription>
                </SheetHeader>

                <div className="flex flex-col justify-between h-full mt-6">
                  <nav className="flex flex-col gap-10">
                    {navItems.map((item) => (
                      <Link
                        key={item.title}
                        href={item.url}
                        onClick={() => setOpen(false)}
                        className={`text-xl uppercase text-center transition ${
                          isActive(item.url)
                            ? "text-secondary"
                            : "text-muted-foreground"
                        }`}
                      >
                        {item.title}
                      </Link>
                    ))}
                  </nav>

                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <p className="text-base text-muted-foreground uppercase">
                        Tema
                      </p>

                      <Button
                        variant="outline"
                        className="text-base text-muted-foreground font-light"
                        onClick={() => setTheme("light")}
                      >
                        Svetla pozadina
                      </Button>
                      <Button
                        variant="outline"
                        className="text-base text-muted-foreground font-light"
                        onClick={() => setTheme("dark")}
                      >
                        Tamna pozadina
                      </Button>
                      <Button
                        variant="outline"
                        className="text-base text-muted-foreground font-light"
                        onClick={() => setTheme("system")}
                      >
                        Sistem
                      </Button>
                    </div>

                    <Button
                      asChild
                      className="bg-amber-500 hover:bg-amber-600 text-white"
                    >
                      <Link href="/services" onClick={() => setOpen(false)}>
                        Zakaži termin
                      </Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          ) : (
            // Isti izgled kao pravo dugme, da nema skoka pri učitavanju
            <Button variant="outline" size="icon" aria-label="Otvori meni">
              <Menu className="h-5 w-5" />
            </Button>
          )}
        </div>

      </div>
    </header>
  )
}