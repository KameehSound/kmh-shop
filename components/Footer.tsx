"use client";

import React from "react";
import Link from "next/link";
import { useMarketplace } from "./MarketplaceProvider";
import { KameehWordmark } from "./KameehWordmark";

export function Footer() {
  const { catalog, currentBeat, setActiveSection } = useMarketplace();
  const waClean = catalog.settings.whatsappNumber.replace(/\D/g, "");

  return (
    <footer
      className={`bg-[#06090f] ${currentBeat ? "pb-32" : "pb-16"} pt-16`}
    >
      <div className="hairline-fade-divider mb-16" />

      <div className="mx-auto max-w-[1160px] px-6 md:px-8">
        <div className="flex flex-col justify-between gap-12 md:flex-row">
          <div className="max-w-sm">
            <Link href="/" className="inline-block">
              <KameehWordmark className="h-7" />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Producción musical, diseño de instrumentales en salas separadas
              (Urbano &amp; Trap / Rock &amp; Indie), mezcla y mastering desde
              Argentina para artistas de todo el mundo.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <div>
              <h3 className="mono-label text-xs font-semibold text-white">
                Sectores &amp; Web
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link
                    href="/beats?sector=urbano"
                    onClick={() => setActiveSection("urbano")}
                    className="hover:text-[#7dd3fc] transition"
                  >
                    Sector Urbano &amp; Trap
                  </Link>
                </li>
                <li>
                  <Link
                    href="/beats?sector=rock-indie"
                    onClick={() => setActiveSection("rock-indie")}
                    className="hover:text-[#7dd3fc] transition"
                  >
                    Sector Rock &amp; Indie
                  </Link>
                </li>
                <li>
                  <Link
                    href="/services"
                    className="hover:text-white transition"
                  >
                    Servicios de Estudio
                  </Link>
                </li>
                <li>
                  <Link
                    href="/portfolio"
                    className="hover:text-white transition"
                  >
                    Créditos (+600K)
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mono-label text-xs font-semibold text-white">
                Contacto Directo
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <a
                    href={catalog.settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition"
                  >
                    Instagram (@kameeh_)
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${waClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition"
                  >
                    WhatsApp Estudio
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${catalog.settings.contactEmail}`}
                    className="hover:text-white transition"
                  >
                    Email Directo
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mono-label text-xs font-semibold text-white">
                Licencias &amp; Admin
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>MP3 · WAV · Stems · 1/1</li>
                <li>Promo 2+1 Activa</li>
                <li>Mercado Pago &amp; PayPal</li>
                <li>
                  <Link
                    href="/admin"
                    id="footer-admin-link"
                    className="text-slate-500 hover:text-[#7dd3fc] transition"
                  >
                    Studio Admin →
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} KAMEEH. Todos los derechos reservados.</p>
          <p>Urbano &amp; Trap · Rock &amp; Indie · Mix &amp; Mastering</p>
        </div>
      </div>
    </footer>
  );
}
