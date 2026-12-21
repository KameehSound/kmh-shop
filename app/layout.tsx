import type { Metadata } from "next";
import {
  Space_Grotesk,
  Plus_Jakarta_Sans,
  Geist_Mono,
} from "next/font/google";
import "./globals.css";
import { MarketplaceProvider } from "@/components/MarketplaceProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LicenseModal } from "@/components/LicenseModal";
import { CartDrawer } from "@/components/CartDrawer";
import { PersistentPlayer } from "@/components/PersistentPlayer";

const spaceGroteskDisplay = Space_Grotesk({
  variable: "--font-display",
  weight: ["500", "700"],
  subsets: ["latin"],
});

const jakartaUi = Plus_Jakarta_Sans({
  variable: "--font-ui",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KAMEEH — Producción Musical, Beat Store (Urbano & Rock Indie), Mix & Master",
  description:
    "Productor musical, Beat Marketplace dividido en Urbano/Trap y Rock/Indie con licencias instantáneas (MP3, WAV, Stems, Exclusivas), Mezcla y Mastering.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${spaceGroteskDisplay.variable} ${jakartaUi.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#06090f] text-white">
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
