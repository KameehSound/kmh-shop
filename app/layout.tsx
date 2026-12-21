import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { MarketplaceProvider } from "@/components/MarketplaceProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LicenseModal } from "@/components/LicenseModal";
import { CartDrawer } from "@/components/CartDrawer";
import { PersistentPlayer } from "@/components/PersistentPlayer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KAMEEH — Beat Marketplace, Mix & Sound Design",
  description:
    "Tienda oficial de beats de Kameeh. Trap, Drill, R&B y Emotional con licencias MP3, WAV, Trackouts/Stems y Exclusivas, más servicios de Mix & Master.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#09090b] text-[#f4efe6]">
        <MarketplaceProvider>
          <Navbar />
          <div className="flex-1 relative z-10">{children}</div>
          <Footer />
          <LicenseModal />
          <CartDrawer />
          <PersistentPlayer />
        </MarketplaceProvider>
      </body>
    </html>
  );
}
