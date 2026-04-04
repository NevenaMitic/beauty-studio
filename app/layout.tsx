import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Roboto, Roboto_Mono, Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import ScrollToTop from "@/components/ScrollToTop";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"], // regular, medium, bold
  display: "swap",
});

export const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});



export const metadata: Metadata = {
  title: "Leyluna Beauty",
  description: "Sve što vam je potrebno za savršen izgled",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("font-sans", geist.variable)}>
      <body
        className={`${roboto.variable} ${robotoMono.variable} scrollbar`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ClerkProvider>
            <Toaster />
            
              <main className="h-full overflow-y-auto scrollbar">
                {children}
                <ScrollToTop />
              </main>
            
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
