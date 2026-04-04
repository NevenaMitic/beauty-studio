'use client'
import { LogOut, Moon, Settings, Sun, User } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTheme } from "next-themes"
import { SidebarTrigger } from "../ui/sidebar"
import { UserButton } from "@clerk/nextjs"


function NavBar() {
  const { theme, setTheme } = useTheme();

  return (
    <nav className="p-4 flex items-center justify-between">
      {/*LEFT SIDE*/}
      <SidebarTrigger />
      {/*RIGHT SIDE*/}
      <div className="flex items-center gap-4">
        <Link href="/">Beauty Studio</Link>

        {/*THEME MENU*/}
        <Button
          variant="outline"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="relative rounded-full w-10 h-10 flex items-center justify-center 
             backdrop-blur-md bg-white/60 dark:bg-black/40 
             border border-gray-200 dark:border-gray-700 
             hover:scale-105 transition-all"
        >
          <Sun className="h-5 w-5 transition-all rotate-0 scale-100 dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-5 w-5 transition-all rotate-90 scale-0 dark:rotate-0 dark:scale-100" />
        </Button>

        {/*USER MENU*/}
        <UserButton />
      </div>
    </nav>
  )
}
export default NavBar