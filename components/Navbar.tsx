"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMarketplace } from "./MarketplaceProvider";

const NAV_LINKS = [
  { href: "/beats", label: "Marketplace" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/services", label: "Servicios" },
  { href: "/contacto", label: "Contacto" },
];

export function Navbar() {
  const pathname = usePathname();
  const { catalog, resolvedCart, total, openCart, toastMessage } =
    useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const itemCount = resolvedCart.length;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-[rgba(244,239,230,0.08)] bg-[#09090b]/85 backdrop-blur-xl">
        {/* Top Promo Strip */}
        {catalog.promo?.enabled && (
          <div className="border-b border-[rgba(244,239,230,0.06)] bg-[#111114] px-4 py-1.5 text-center text-xs text-[#a8a196]">
            <span className="mono-label mr-2 text-[#d4a853]">
              {catalog.promo.title}
            </span>
            <span className="hidden sm:inline">{catalog.promo.subtitle}</span>
            <Link
              href="/beats"
              className="ml-2 underline decoration-[#d4a853]/60 underline-offset-4 text-[#f4efe6] hover:text-[#d4a853] transition"
            >
              Explorar catálogo →
            </Link>
          </div>
        )}

        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
          {/* Brand Logo */}
          <Link
            href="/"
            id="nav-brand-link"
            className="group flex items-center gap-3"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#18181d] border border-[rgba(244,239,230,0.12)] text-xs font-bold tracking-widest text-[#d4a853] group-hover:border-[#d4a853]/50 transition">
              KMH
            </span>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-[0.22em] text-[#f4efe6]">
                KAMEEH
              </span>
              <span className="mono-label text-[10px] text-[#706a60] leading-none">
                SOUND STUDIO
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-1.5 rounded-full bg-[#121216] p-1.5 border border-[rgba(244,239,230,0.07)]"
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
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-[#f4efe6] text-[#09090b]"
                      : "text-[#a8a196] hover:text-[#f4efe6]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Cart + Mobile Hamburger */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              id="nav-open-cart-btn"
              onClick={openCart}
              className="flex items-center gap-2.5 rounded-full bg-[#16161b] border border-[rgba(244,239,230,0.12)] px-4 py-2 text-sm font-medium text-[#f4efe6] hover:border-[#d4a853]/60 transition cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4 text-[#d4a853]"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                />
              </svg>
              <span className="hidden sm:inline">Carrito</span>
              {itemCount > 0 && (
                <span className="flex items-center gap-1 rounded-full bg-[#d4a853] px-2 py-0.5 text-xs font-bold text-[#09090b]">
                  {itemCount} • ${total}
                </span>
              )}
              {itemCount === 0 && (
                <span className="rounded-full bg-[rgba(244,239,230,0.08)] px-2 py-0.5 text-xs text-[#a8a196]">
                  0
                </span>
              )}
            </button>

            <button
              type="button"
              id="nav-mobile-menu-btn"
              aria-label="Abrir menú"
              onClick={() => setMobileOpen((v) => !v)}
              className="flex md:hidden h-10 w-10 items-center justify-center rounded-full bg-[#16161b] border border-[rgba(244,239,230,0.1)] text-[#f4efe6]"
            >
              {mobileOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[rgba(244,239,230,0.08)] bg-[#0d0d11] px-5 py-4 space-y-2">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-xl px-4 py-3 text-sm font-medium ${
                    active
                      ? "bg-[#f4efe6] text-[#09090b]"
                      : "text-[#a8a196] hover:bg-[#17171d] hover:text-[#f4efe6]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-4 py-3 text-xs mono-label text-[#706a60] hover:text-[#d4a853]"
            >
              Panel Admin
            </Link>
          </div>
        )}
      </header>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-24 right-5 z-50 flex items-center gap-3 rounded-xl bg-[#18181f] border border-[#d4a853]/40 px-4 py-3 text-sm text-[#f4efe6] shadow-2xl"
        >
          <span className="h-2 w-2 rounded-full bg-[#d4a853]" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={openCart}
            className="ml-1 text-xs font-semibold text-[#d4a853] underline underline-offset-2 cursor-pointer"
          >
            Ver carrito
          </button>
        </div>
      )}
    </>
  );
}
