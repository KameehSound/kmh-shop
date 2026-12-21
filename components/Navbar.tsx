"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMarketplace } from "./MarketplaceProvider";
import { KameehWordmark } from "./KameehWordmark";

const NAV_LINKS = [
  { href: "/beats", label: "Beat Store" },
  { href: "/services", label: "Servicios" },
  { href: "/portfolio", label: "Créditos" },
  { href: "/contacto", label: "Contacto" },
];

export function Navbar() {
  const pathname = usePathname();
  const { resolvedCart, total, openCart, toastMessage } = useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const itemCount = resolvedCart.length;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#06090f]/80 backdrop-blur-xl border-b border-slate-800/70">
        <div className="mx-auto flex h-[72px] max-w-[1160px] items-center justify-between px-5 md:px-8">
          <Link
            href="/"
            id="nav-brand-link"
            className="flex items-center py-2 opacity-95 hover:opacity-100 transition"
          >
            <KameehWordmark className="h-7 sm:h-[30px]" />
          </Link>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7"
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
                  className={`relative py-1 text-sm font-medium transition duration-200 ${
                    active
                      ? "text-white after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-[2px] after:rounded-full after:bg-gradient-to-r after:from-[#2563eb] after:to-[#38bdf8]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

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
                className="h-4 w-4 text-[#7dd3fc]"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                />
              </svg>
              <span className="hidden sm:inline">Carrito</span>
              {itemCount > 0 ? (
                <span className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#0284c7] px-2 py-0.5 text-[11px] font-bold text-white">
                  {itemCount} · ${total}
                </span>
              ) : (
                <span className="text-xs text-slate-400">0</span>
              )}
            </button>

            <Link
              href="/contacto"
              className="btn-cobalt hidden sm:inline-flex items-center px-5 py-2 text-xs sm:text-sm"
            >
              Trabajemos
            </Link>

            <button
              type="button"
              id="nav-mobile-menu-btn"
              aria-label="Abrir menú"
              onClick={() => setMobileOpen((v) => !v)}
              className="flex md:hidden h-10 w-10 flex-col items-end justify-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/70 px-2.5"
            >
              <span
                className={`h-[1.5px] bg-white transition-all ${
                  mobileOpen ? "w-5 rotate-45 translate-y-[4px]" : "w-5"
                }`}
              />
              <span
                className={`h-[1.5px] bg-[#38bdf8] transition-all ${
                  mobileOpen ? "w-5 -rotate-45 -translate-y-[3.5px]" : "w-3.5"
                }`}
              />
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-800 bg-[#080d17]/95 backdrop-blur-xl px-6 py-5 space-y-2">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-xl px-4 py-3 text-sm font-medium ${
                    active
                      ? "bg-[#2563eb] text-white"
                      : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-4 py-2.5 text-xs mono-label text-slate-500 hover:text-white"
            >
              Studio Admin →
            </Link>
          </div>
        )}
      </header>

      {toastMessage && (
        <div
          role="status"
          className="fixed top-20 right-5 z-50 flex items-center gap-3 rounded-full bg-[#0f172a] border border-[#38bdf8]/40 px-5 py-3 text-xs sm:text-sm text-white shadow-2xl"
        >
          <span className="h-2 w-2 rounded-full bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={openCart}
            className="ml-1 text-xs font-semibold text-[#7dd3fc] underline underline-offset-2 cursor-pointer"
          >
            Ver carrito
          </button>
        </div>
      )}
    </>
  );
}
