// app/admin/layout.tsx
import NavBar from "@/components/admin/NavBar"
import SideBar from "@/components/admin/SideBar"
import { ThemeProvider } from "@/components/providers/ThemeProvider"
import { SidebarProvider } from "@/components/ui/sidebar"
import { auth } from "@clerk/nextjs/server"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/Auth"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // nije ulogovan
  const { userId } = await auth()
  if (!userId) redirect("/login")

  // ulogovan, ali nije vlasnik (isto pravilo kao u API rutama)
  if (!(await requireAdmin())) redirect("/unauthorized")

  const cookieStore = await cookies()
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true"

  return (
    <div className="flex min-h-screen">
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <SidebarProvider defaultOpen={defaultOpen}>
          <SideBar />
          <main className="w-full h-screen">
            <NavBar />
            <div className="px-4">{children}</div>
          </main>
        </SidebarProvider>
      </ThemeProvider>
    </div>
  )
}