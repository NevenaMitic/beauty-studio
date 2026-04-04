import NavBar from "@/components/admin/NavBar";
import SideBar from "@/components/admin/SideBar";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { SidebarProvider } from "@/components/ui/sidebar";
import { currentUser } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  // ako nije loginovan
  if (!user) {
    redirect("/login");
  }

  const email = user.emailAddresses[0]?.emailAddress;

  // ako nije vlasnik
  if (email !== ADMIN_EMAIL) {
    redirect("/unauthorized");
  }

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
  );
}