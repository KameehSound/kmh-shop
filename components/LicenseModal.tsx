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
      if (licenseModalBeat.exclusiveOnly) {
        setSelectedId("exclusive");
      } else {
        setSelectedId("wav");
      }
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLicenseModal();
      }}
    >
      <div className="studio-panel relative w-full max-w-3xl rounded-2xl p-6 md:p-8 my-8">
        {/* Close */}
        <button
          type="button"
          id="close-license-modal-btn"
          onClick={closeLicenseModal}
          aria-label="Cerrar selector de licencias"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-[#18181f] border border-[rgba(244,239,230,0.1)] text-[#a8a196] hover:text-[#f4efe6] cursor-pointer"
        >
          ✕
        </button>

        {/* Beat Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-[rgba(244,239,230,0.08)] pr-10">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[rgba(244,239,230,0.12)]">
            <img
              src={licenseModalBeat.coverUrl}
              alt={licenseModalBeat.title}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => playBeat(licenseModalBeat)}
              aria-label="Escuchar preview"
              className="absolute inset-0 flex items-center justify-center bg-black/45 text-[#f4efe6] hover:bg-black/60 transition cursor-pointer"
            >
              {isThisBeatPlaying ? "❚❚" : "▶"}
            </button>
          </div>
          <div>
            <span className="mono-label text-[#d4a853]">
              SELECCIONÁ TU LICENCIA
            </span>
            <h2
              id="license-modal-title"
              className="text-2xl font-bold text-[#f4efe6] mt-0.5"
            >
              {licenseModalBeat.title}
            </h2>
            <p className="text-sm text-[#a8a196] mt-1">
              {licenseModalBeat.genre} • {licenseModalBeat.bpm} BPM •{" "}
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
                className={`relative flex flex-col justify-between rounded-xl p-4 text-left transition cursor-pointer border ${
                  selected
                    ? "bg-[#1e1c18] border-[#d4a853] shadow-[0_0_0_1px_rgba(212,168,83,0.4)]"
                    : "bg-[#121216] border-[rgba(244,239,230,0.08)] hover:border-[rgba(244,239,230,0.22)]"
                }`}
              >
                {tier.badge && (
                  <span
                    className={`self-start rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider mb-2 ${
                      selected
                        ? "bg-[#d4a853] text-[#09090b]"
                        : "bg-[rgba(244,239,230,0.08)] text-[#d4a853]"
                    }`}
                  >
                    {tier.badge}
                  </span>
                )}
                <div className="flex w-full items-baseline justify-between gap-2">
                  <span className="font-semibold text-base text-[#f4efe6]">
                    {tier.name}
                  </span>
                  <span className="text-xl font-bold text-[#d4a853]">
                    ${price}
                    <span className="ml-1 text-[11px] font-normal text-[#a8a196]">
                      {catalog.settings.currencyLabel}
                    </span>
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#a8a196]">
                  {tier.filesIncluded}
                </p>
                <p className="mt-0.5 text-[11px] text-[#706a60]">
                  {tier.streamsLimit}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Tier Terms Breakdown */}
        <div className="studio-well mt-5 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2.5">
            <span className="mono-label text-[#a8a196]">
              QUÉ INCLUYE {activeLicense.name.toUpperCase()}
            </span>
            <span className="text-xs text-[#d4a853]">
              {activeLicense.isExclusive
                ? "Cesión exclusiva"
                : "Licencia comercial no exclusiva"}
            </span>
          </div>
          <ul className="grid sm:grid-cols-2 gap-2 text-xs text-[#f4efe6]/90">
            {activeLicense.features.map((feat, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-[#d4a853] mt-0.5">✓</span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Promo note & CTAs */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[rgba(244,239,230,0.08)]">
          <div className="text-xs text-[#a8a196]">
            {catalog.promo?.enabled && !activeLicense.isExclusive ? (
              <span>
                <strong className="text-[#d4a853]">
                  Promo {catalog.promo.buyCount}+{catalog.promo.freeCount}:
                </strong>{" "}
                combinable con otros beats en el carrito.
              </span>
            ) : (
              <span>Entrega de archivos sin tags + contrato PDF.</span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              id="modal-add-to-cart-btn"
              onClick={() => addToCart(licenseModalBeat.id, activeLicense.id)}
              className="btn-studio rounded-full px-5 py-3 text-sm font-medium cursor-pointer"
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
              className="btn-gold rounded-full px-6 py-3 text-sm cursor-pointer"
            >
              Comprar ahora • ${activePrice} {catalog.settings.currencyLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
