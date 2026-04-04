"use client"

import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar"
import { ReactNode } from "react"
import BackgroundWrapper from "@/components/providers/BackgroundWrapper";

export default function ClientNavbar({ children }: { children: ReactNode; }) {
    return (
        <div>
            <BackgroundWrapper>
                <NavBar />
                {children}
                <Footer />
            </BackgroundWrapper>
        </div>
    )
}