import type { Metadata } from "next";
import { Roboto, Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { MarketplaceProvider } from "@/components/MarketplaceProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LicenseModal } from "@/components/LicenseModal";
import { CartDrawer } from "@/components/CartDrawer";
import { PersistentPlayer } from "@/components/PersistentPlayer";

const robotoDisplay = Roboto({
  variable: "--font-display",
  weight: ["700", "900"],
  subsets: ["latin"],
});

const interUi = Inter({
  variable: "--font-ui",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KAMEEH — Productor Musical, Beat Store, Mix & Mastering",
  description:
    "Producción musical, Beat Marketplace con licencias instantáneas (MP3, WAV, Stems, Exclusivas), Mezcla y Mastering al estándar de la industria.",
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
      className={`${robotoDisplay.variable} ${interUi.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-black text-white">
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
