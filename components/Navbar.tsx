"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMarketplace } from "./MarketplaceProvider";
import { KameehWordmark } from "./KameehWordmark";

const NAV_LINKS = [
  { href: "/beats", label: "Beat Store" },
  { href: "/services", label: "Mis Servicios" },
  { href: "/portfolio", label: "Mis Trabajos" },
  { href: "/contacto", label: "Contacto" },
];

export function Navbar() {
  const pathname = usePathname();
  const { resolvedCart, total, openCart, toastMessage } = useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const itemCount = resolvedCart.length;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-black/70 backdrop-blur-md border-b border-white/[0.06]">
        <div className="mx-auto flex h-[72px] max-w-[1160px] items-center justify-between px-5 md:px-8">
          {/* Geometric KAMEEH Wordmark with Crimson A-Slash */}
          <Link
            href="/"
            id="nav-brand-link"
            className="flex items-center py-2 opacity-95 hover:opacity-100 transition"
          >
            <KameehWordmark className="h-5 sm:h-[22px]" />
          </Link>

          {/* Center Minimalist Links (Crivas style: clean text links, #ffffff80 -> #ffffff) */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-8"
          >
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  id={`nav-link-${item.href.replace("/", "")}`}
                  className={`text-sm font-medium transition duration-300 ${
                    active
                      ? "text-white"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Cart + Outlined "Contáctame" Pill + Staggered Mobile Icon */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              id="nav-open-cart-btn"
              onClick={openCart}
              className="btn-outline-pill flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4 text-white/85"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                />
              </svg>
              <span className="hidden sm:inline">Carrito</span>
              {itemCount > 0 ? (
                <span className="rounded-full bg-[#c2021f] px-2 py-0.5 text-[11px] font-bold text-white">
                  {itemCount} · ${total}
                </span>
              ) : (
                <span className="text-xs text-white/50">0</span>
              )}
            </button>

            <Link
              href="/contacto"
              className="btn-outline-pill hidden sm:inline-flex items-center px-5 py-2 text-sm font-normal"
            >
              Contáctame
            </Link>

            {/* Minimalist 2-line staggered hamburger on mobile */}
            <button
              type="button"
              id="nav-mobile-menu-btn"
              aria-label="Abrir menú"
              onClick={() => setMobileOpen((v) => !v)}
              className="flex md:hidden h-10 w-10 flex-col items-end justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-2.5"
            >
              <span
                className={`h-[1.5px] bg-white transition-all ${
                  mobileOpen ? "w-5 rotate-45 translate-y-[4px]" : "w-5"
                }`}
              />
              <span
                className={`h-[1.5px] bg-white transition-all ${
                  mobileOpen ? "w-5 -rotate-45 -translate-y-[3.5px]" : "w-3.5"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Mobile Glass Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0b0b0b]/95 backdrop-blur-xl px-6 py-5 space-y-2">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-xl px-4 py-3 text-sm font-medium ${
                    active
                      ? "bg-white text-black"
                      : "text-white/70 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-4 py-2.5 text-xs mono-label text-white/40 hover:text-white"
            >
              Studio Admin →
            </Link>
          </div>
        )}
      </header>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-20 right-5 z-50 flex items-center gap-3 rounded-full bg-[#141414] border border-white/20 px-5 py-3 text-xs sm:text-sm text-white shadow-2xl"
        >
          <span className="h-2 w-2 rounded-full bg-[#c2021f]" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={openCart}
            className="ml-1 text-xs font-semibold text-[#ff3352] underline underline-offset-2 cursor-pointer"
          >
            Ver carrito
          </button>
        </div>
      )}
    </>
  );
}
