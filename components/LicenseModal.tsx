"use client";

import React, { useEffect, useState } from "react";
import { useMarketplace } from "./MarketplaceProvider";
import { type LicenseTierId, getBeatLicensePrice } from "@/lib/types";

export function LicenseModal() {
  const {
    catalog,
    licenseModalBeat,
    closeLicenseModal,
    addToCart,
    openCart,
    currentBeat,
    isPlaying,
    playBeat,
  } = useMarketplace();

  const [selectedId, setSelectedId] = useState<LicenseTierId>("wav");

  useEffect(() => {
    if (licenseModalBeat) {
      setSelectedId(licenseModalBeat.exclusiveOnly ? "exclusive" : "wav");
    }
  }, [licenseModalBeat]);

  if (!licenseModalBeat) return null;

  const availableLicenses = licenseModalBeat.exclusiveOnly
    ? catalog.licenses.filter((l) => l.id === "exclusive")
    : catalog.licenses;

  const activeLicense =
    availableLicenses.find((l) => l.id === selectedId) || availableLicenses[0];

  if (!activeLicense) return null;

  const activePrice = getBeatLicensePrice(licenseModalBeat, activeLicense);
  const isThisBeatPlaying =
    currentBeat?.id === licenseModalBeat.id && isPlaying;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="license-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLicenseModal();
      }}
    >
      <div className="crivas-card relative w-full max-w-3xl p-6 md:p-8 my-8 border border-white/15">
        <button
          type="button"
          id="close-license-modal-btn"
          onClick={closeLicenseModal}
          aria-label="Cerrar selector de licencias"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-[#1e1e1e] border border-white/15 text-white/60 hover:text-white cursor-pointer"
        >
          ✕
        </button>

        {/* Beat Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-white/10 pr-10">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[10px] border border-white/15">
            <img
              src={licenseModalBeat.coverUrl}
              alt={licenseModalBeat.title}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => playBeat(licenseModalBeat)}
              aria-label="Escuchar preview"
              className="absolute inset-0 flex items-center justify-center bg-black/45 text-white hover:bg-[#c2021f]/80 transition cursor-pointer"
            >
              {isThisBeatPlaying ? "❚❚" : "▶"}
            </button>
          </div>
          <div>
            <span className="section-dash mb-2" />
            <h2
              id="license-modal-title"
              className="font-display-upper text-2xl font-black text-white"
            >
              {licenseModalBeat.title}{" "}
              <span className="text-white/45">· LICENCIAS</span>
            </h2>
            <p className="text-sm text-white/55 mt-1">
              {licenseModalBeat.genre} · {licenseModalBeat.bpm} BPM ·{" "}
              {licenseModalBeat.key}
            </p>
          </div>
        </div>

        {/* License Tiers Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {availableLicenses.map((tier) => {
            const price = getBeatLicensePrice(licenseModalBeat, tier);
            const selected = tier.id === activeLicense.id;
            return (
              <button
                key={tier.id}
                type="button"
                id={`select-license-${tier.id}`}
                onClick={() => setSelectedId(tier.id)}
                className={`relative flex flex-col justify-between rounded-[12px] p-4 text-left transition cursor-pointer border ${
                  selected
                    ? "bg-[#1d1214] border-[#c2021f] shadow-[0_0_0_1px_rgba(194,2,31,0.5)]"
                    : "bg-[#1a1a1a] border-white/10 hover:border-white/25"
                }`}
              >
                {tier.badge && (
                  <span
                    className={`self-start rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider mb-2 ${
                      selected
                        ? "bg-[#c2021f] text-white"
                        : "bg-white/10 text-white/80"
                    }`}
                  >
                    {tier.badge}
                  </span>
                )}
                <div className="flex w-full items-baseline justify-between gap-2">
                  <span className="font-display-upper font-bold text-base text-white">
                    {tier.name}
                  </span>
                  <span className="text-xl font-black text-white">
                    ${price}
                    <span className="ml-1 text-[11px] font-normal text-white/50">
                      {catalog.settings.currencyLabel}
                    </span>
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-white/65">
                  {tier.filesIncluded}
                </p>
                <p className="mt-0.5 text-[11px] text-white/40">
                  {tier.streamsLimit}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Tier Terms Breakdown */}
        <div className="mt-5 rounded-[10px] bg-[#0d0d0d] border border-white/10 p-4">
          <div className="flex items-center justify-between mb-2.5">
            <span className="mono-label text-white/60">
              INCLUIDO EN {activeLicense.name.toUpperCase()}
            </span>
            <span className="text-xs font-medium text-[#ff3b56]">
              {activeLicense.isExclusive
                ? "Cesión exclusiva 1 de 1"
                : "Licencia comercial sin tags"}
            </span>
          </div>
          <ul className="grid sm:grid-cols-2 gap-2 text-xs text-white/85">
            {activeLicense.features.map((feat, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-[#c2021f] font-bold mt-0.5">✓</span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Promo note & CTAs */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/10">
          <div className="text-xs text-white/55">
            {catalog.promo?.enabled && !activeLicense.isExclusive ? (
              <span>
                <strong className="text-white">
                  Promo {catalog.promo.buyCount}+{catalog.promo.freeCount} Gratis:
                </strong>{" "}
                combinable automáticamente en tu carrito.
              </span>
            ) : (
              <span>Archivos de estudio sin marcas + contrato incluido.</span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              id="modal-add-to-cart-btn"
              onClick={() => addToCart(licenseModalBeat.id, activeLicense.id)}
              className="btn-outline-pill px-5 py-3 text-sm font-medium cursor-pointer"
            >
              + Agregar al carrito
            </button>
            <button
              type="button"
              id="modal-buy-now-btn"
              onClick={() => {
                addToCart(licenseModalBeat.id, activeLicense.id);
                openCart();
              }}
              className="btn-crimson px-6 py-3 text-sm cursor-pointer"
            >
              Comprar ahora · ${activePrice} {catalog.settings.currencyLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
