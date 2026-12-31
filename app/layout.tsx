import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import CinematicAtmosphere from "@/components/CinematicAtmosphere";
import LuxuryCursor from "@/components/LuxuryCursor";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: "Aurelia Residence — Architectural Sequence & Estate",
  description:
    "An interactive architectural walkthrough of Aurelia Residence—crafted in limestone, American walnut, and twilight light.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${cormorant.variable} antialiased`}
    >
      <body className="min-h-full bg-[#0C0B0A] text-[#F4EFE6]">
        <SmoothScrollProvider>
          <CinematicAtmosphere />
          <SiteHeader />
          {children}
          <SiteFooter />
          <LuxuryCursor />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
