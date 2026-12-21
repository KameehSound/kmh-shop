"use client";

import React from "react";
import Link from "next/link";
import { useMarketplace } from "./MarketplaceProvider";

export function Footer() {
  const { catalog, currentBeat } = useMarketplace();
  const waClean = catalog.settings.whatsappNumber.replace(/\D/g, "");

  return (
    <footer
      className={`border-t border-[rgba(244,239,230,0.08)] bg-[#070709] ${
        currentBeat ? "pb-28" : "pb-12"
      } pt-16`}
    >
      <div className="mx-auto max-w-7xl px-6 md:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#18181d] border border-[rgba(244,239,230,0.12)] text-xs font-bold text-[#d4a853]">
                KMH
              </span>
              <span className="text-base font-bold tracking-[0.22em] text-[#f4efe6]">
                KAMEEH
              </span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#a8a196]">
              Producción musical, sound design, mezcla y mastering profesional.
              Más de 100 lanzamientos trabajados y +600.000 reproducciones en
              plataformas digitales.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[#a8a196]">
              <a
                href={`https://wa.me/${waClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-studio rounded-full px-4 py-2"
              >
                WhatsApp Directo ↗
              </a>
              <a
                href={catalog.settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-studio rounded-full px-4 py-2"
              >
                Instagram @kameeh_ ↗
              </a>
            </div>
          </div>

          <div>
            <span className="mono-label text-[#706a60]">NAVEGACIÓN</span>
            <ul className="mt-4 space-y-2.5 text-sm text-[#a8a196]">
              <li>
                <Link href="/beats" className="hover:text-[#f4efe6] transition">
                  Beat Marketplace
                </Link>
              </li>
              <li>
                <Link
                  href="/portfolio"
                  className="hover:text-[#f4efe6] transition"
                >
                  Portfolio & Créditos
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="hover:text-[#f4efe6] transition"
                >
                  Mix, Master & Custom Beats
                </Link>
              </li>
              <li>
                <Link
                  href="/contacto"
                  className="hover:text-[#f4efe6] transition"
                >
                  Contacto
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <span className="mono-label text-[#706a60]">LICENCIAS & PAGOS</span>
            <ul className="mt-4 space-y-2.5 text-sm text-[#a8a196]">
              <li>MP3 / WAV / Trackouts Stems</li>
              <li>Derechos Exclusivos 1 de 1</li>
              <li>Mercado Pago (Argentina)</li>
              <li>PayPal Internacional</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[rgba(244,239,230,0.06)] pt-6 text-xs text-[#706a60]">
          <p>© {new Date().getFullYear()} KAMEEH Sound Design. Todos los derechos reservados.</p>
          <Link
            href="/admin"
            id="footer-admin-link"
            className="mono-label text-[11px] text-[#706a60] hover:text-[#d4a853] transition"
          >
            Studio Admin →
          </Link>
        </div>
      </div>
    </footer>
  );
}
