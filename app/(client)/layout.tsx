import type { ReactNode } from "react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import BackgroundWrapper from "@/components/providers/BackgroundWrapper";

export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <BackgroundWrapper>
      <NavBar />
      {children}
      <Footer />
    </BackgroundWrapper>
  );
}