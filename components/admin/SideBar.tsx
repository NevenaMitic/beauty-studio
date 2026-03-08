"use client"

import {
    Calendar,
    Home,
    Settings,
    Plus,
    List,
    Scissors,
    Images,
    ChartColumnStacked
} from "lucide-react"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
} from "../ui/sidebar"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { UserButton, useUser } from "@clerk/nextjs"

const mainItems = [
    {
        title: "Dashboard",
        url: "/admin",
        icon: Home,
    },
    {
        title: "Kalendar",
        url: "/admin/calendar",
        icon: Calendar,
    },
    {
        title: "Kategorije",
        url: "/admin/categories",
        icon: ChartColumnStacked,
    },
    {
        title: "Usluge",
        url: "/admin/services",
        icon: Scissors,
    },
    {
        title: "Galerija",
        url: "/admin/gallery",
        icon: Images,
    },
]

function SideBar() {
    const pathname = usePathname();
    const { user } = useUser();
    if (!user) return null; 

    return (
        <Sidebar collapsible="icon">
            {/* HEADER */}
            <SidebarHeader className="py-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild>
                            <Link href="/">
                                <Image
                                    src="/logo.png"
                                    alt="Logo"
                                    width={32}
                                    height={32}
                                />
                                <span className="ml-2 font-bold text-lg">
                                    Beauty Studio Admin
                                </span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarSeparator/>

            {/* CONTENT */}
            <SidebarContent>
                {/* MAIN NAVIGATION */}
                <SidebarGroup>
                    <SidebarGroupLabel>Salon</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {mainItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={pathname === item.url}
                                    >
                                        <Link href={item.url}>
                                            <item.icon />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                {/* APPOINTMENTS GROUP */}
                <SidebarGroup>
                    <SidebarGroupLabel>Zakazivanja</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    isActive={pathname === "/admin/appointments"}
                                >
                                    <Link href="/admin/appointments">
                                        <List />
                                        <span>Svi termini</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    isActive={pathname === "/admin/appointments/new"}
                                >
                                    <Link href="/admin/appointments/new">
                                        <Plus />
                                        <span>Dodaj termin</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                {/* SETTINGS */}
                <SidebarGroup>
                    <SidebarGroupLabel>Podešavanja</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    isActive={pathname === "/settings"}
                                >
                                    <Link href="/settings">
                                        <Settings />
                                        <span>Informacije o salonu</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            {/* FOOTER */}
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem className="flex items-center gap-4">
                        <UserButton />
                        <span>{user.firstName} {user.lastName}</span>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    )
}

export default SideBar