"use client";

import React, { useEffect, useState } from "react";
import { useMarketplace } from "./MarketplaceProvider";
import {
  BEAT_SECTIONS_META,
  type LicenseTierId,
  getBeatLicensePrice,
  getBeatSection,
} from "@/lib/types";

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
  const beatSection = BEAT_SECTIONS_META[getBeatSection(licenseModalBeat)];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="license-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070d]/85 backdrop-blur-md p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLicenseModal();
      }}
    >
      <div className="kmh-card relative w-full max-w-3xl p-6 md:p-8 my-8 border border-slate-700/80">
        <button
          type="button"
          id="close-license-modal-btn"
          onClick={closeLicenseModal}
          aria-label="Cerrar selector de licencias"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
        >
          ✕
        </button>

        {/* Beat Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-slate-800 pr-10">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[12px] border border-slate-700">
            <img
              src={licenseModalBeat.coverUrl}
              alt={licenseModalBeat.title}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => playBeat(licenseModalBeat)}
              aria-label="Escuchar preview"
              className="absolute inset-0 flex items-center justify-center bg-black/45 text-white hover:bg-[#2563eb]/80 transition cursor-pointer"
            >
              {isThisBeatPlaying ? "❚❚" : "▶"}
            </button>
          </div>
          <div>
            <span className="section-tag mb-1.5">{beatSection.label}</span>
            <h2
              id="license-modal-title"
              className="font-display-upper text-2xl font-bold text-white"
            >
              {licenseModalBeat.title}{" "}
              <span className="text-slate-400">· LICENCIAS</span>
            </h2>
            <p className="text-sm text-slate-400 mt-1">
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
                className={`relative flex flex-col justify-between rounded-[14px] p-4 text-left transition cursor-pointer border ${
                  selected
                    ? "bg-[#111f38] border-[#38bdf8] shadow-[0_0_0_1px_rgba(56,189,248,0.45)]"
                    : "bg-[#0b1220] border-slate-800 hover:border-slate-600"
                }`}
              >
                {tier.badge && (
                  <span
                    className={`self-start rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider mb-2 ${
                      selected
                        ? "bg-[#2563eb] text-white"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {tier.badge}
                  </span>
                )}
                <div className="flex w-full items-baseline justify-between gap-2">
                  <span className="font-display-upper font-bold text-base text-white">
                    {tier.name}
                  </span>
                  <span className="text-xl font-bold text-white">
                    ${price}
                    <span className="ml-1 text-[11px] font-normal text-slate-400">
                      {catalog.settings.currencyLabel}
                    </span>
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300">
                  {tier.filesIncluded}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {tier.streamsLimit}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Tier Terms Breakdown */}
        <div className="mt-5 rounded-[12px] bg-[#080d18] border border-slate-800 p-4">
          <div className="flex items-center justify-between mb-2.5">
            <span className="mono-label text-slate-400">
              INCLUIDO EN {activeLicense.name.toUpperCase()}
            </span>
            <span className="text-xs font-medium text-[#7dd3fc]">
              {activeLicense.isExclusive
                ? "Cesión exclusiva 1 de 1"
                : "Licencia comercial sin tags"}
            </span>
          </div>
          <ul className="grid sm:grid-cols-2 gap-2 text-xs text-slate-200">
            {activeLicense.features.map((feat, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-[#38bdf8] font-bold mt-0.5">✓</span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Promo note & CTAs */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <div className="text-xs text-slate-400">
            {catalog.promo?.enabled && !activeLicense.isExclusive ? (
              <span>
                <strong className="text-white">
                  Promo {catalog.promo.buyCount}+{catalog.promo.freeCount} Gratis:
                </strong>{" "}
                combinable entre Urbano y Rock Indie en el carrito.
              </span>
            ) : (
              <span>Archivos de estudio sin marcas + licencia incluida.</span>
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
              className="btn-cobalt px-6 py-3 text-sm cursor-pointer"
            >
              Comprar ahora · ${activePrice} {catalog.settings.currencyLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
