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

const salonItems = [
    {
        title: "Početna",
        url: "/admin",
        icon: Home,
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
];

const appointmentsItems = [
    {
        title: "Kalendar",
        url:"/admin/calendar",
        icon: Calendar
    },
    {
        title:"Svi termini",
        url:"/admin/appointments",
        icon: List
    },
    {
        title: "Dodaj termin",
        url:"/services",
        icon: Plus
    }

]

function SideBar() {
    const pathname = usePathname();
    const { user } = useUser();
    if (!user) return null; 

    return (
        <Sidebar collapsible="icon" className="bg-sidebar">
            {/* HEADER */}
            <SidebarHeader className="py-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild>
                            <Link href="/">
                                <Image
                                    src="/logo.png"
                                    alt="Logo"
                                    width={64}
                                    height={64}
                                />
                                <span className="ml-1 font-light text-base uppercase">
                                    Leyluna Beauty Admin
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
                            {salonItems.map((item) => (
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
                              {appointmentsItems.map((item) => (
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

                {/* SETTINGS */}
                <SidebarGroup>
                    <SidebarGroupLabel>Podešavanja</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    isActive={pathname === "/admin/info"}
                                >
                                    <Link href="/admin/info">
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
                    <SidebarMenuItem className="flex items-center gap-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0">
                        <UserButton />
                        <span className="truncate group-data-[collapsible=icon]:hidden">
                            {user.firstName} {user.lastName}
                        </span>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    )
}

export default SideBar