"use client";

import React from "react";
import Link from "next/link";
import { useMarketplace } from "./MarketplaceProvider";
import { KameehWordmark } from "./KameehWordmark";

export function Footer() {
  const { catalog, currentBeat } = useMarketplace();
  const waClean = catalog.settings.whatsappNumber.replace(/\D/g, "");

  return (
    <footer
      className={`bg-black ${currentBeat ? "pb-32" : "pb-16"} pt-16`}
    >
      <div className="hairline-fade-divider mb-16" />

      <div className="mx-auto max-w-[1160px] px-6 md:px-8">
        {/* Asymmetric 2-side layout inspired by crivasoficial.com */}
        <div className="flex flex-col justify-between gap-12 md:flex-row">
          <div className="max-w-sm">
            <Link href="/" className="inline-block">
              <KameehWordmark className="h-6" />
            </Link>
            <p className="mt-5 text-base leading-relaxed text-white/50">
              Tu música, tu identidad.
              <br />
              Vamos a darle un sonido a su altura.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-12 sm:grid-cols-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                Navegación
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-white/50">
                <li>
                  <Link href="/beats" className="hover:text-white transition">
                    Beat Store
                  </Link>
                </li>
                <li>
                  <Link
                    href="/services"
                    className="hover:text-white transition"
                  >
                    Mis Servicios
                  </Link>
                </li>
                <li>
                  <Link
                    href="/portfolio"
                    className="hover:text-white transition"
                  >
                    Mis Trabajos
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contacto"
                    className="hover:text-white transition"
                  >
                    Contacto
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                Redes & Contacto
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-white/50">
                <li>
                  <a
                    href={catalog.settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${waClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition"
                  >
                    WhatsApp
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
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                Marketplace
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-white/50">
                <li>MP3 · WAV · Stems</li>
                <li>Promo 2+1 Activa</li>
                <li>MP · PayPal · CLABE MX</li>
                <li>
                  <Link
                    href="/admin"
                    id="footer-admin-link"
                    className="text-white/35 hover:text-white transition"
                  >
                    Studio Admin →
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-white/35">
          <p>© {new Date().getFullYear()} KAMEEH. Todos los derechos reservados.</p>
          <p>Producción Musical · Beat Store · Mezcla & Mastering</p>
        </div>
      </div>
    </footer>
  );
}
