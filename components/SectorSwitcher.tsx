"use client";

import React from "react";
import { BEAT_SECTIONS_META, type BeatSection } from "@/lib/types";
import { useMarketplace } from "./MarketplaceProvider";

export function SectorSwitcher({
  onSelect,
  compact = false,
}: {
  onSelect?: (section: BeatSection) => void;
  compact?: boolean;
}) {
  const { activeSection, setActiveSection, urbanoCount, rockIndieCount } =
    useMarketplace();

  const handleChoose = (sec: BeatSection) => {
    setActiveSection(sec);
    onSelect?.(sec);
  };

  const cards: {
    id: BeatSection;
    count: number;
    accentRing: string;
    accentDot: string;
    accentBadge: string;
  }[] = [
    {
      id: "urbano",
      count: urbanoCount,
      accentRing:
        "border-[#3b82f6]/70 bg-gradient-to-br from-[#132347] via-[#0e182c] to-[#0a101d] shadow-[0_14px_38px_-12px_rgba(37,99,235,0.5)]",
      accentDot: "bg-[#3b82f6] shadow-[0_0_10px_#3b82f6]",
      accentBadge: "bg-[#2563eb]/25 text-[#93c5fd] border border-[#3b82f6]/40",
    },
    {
      id: "rock-indie",
      count: rockIndieCount,
      accentRing:
        "border-[#38bdf8]/70 bg-gradient-to-br from-[#0e2a3d] via-[#0d1a2b] to-[#0a101d] shadow-[0_14px_38px_-12px_rgba(56,189,248,0.45)]",
      accentDot: "bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]",
      accentBadge: "bg-[#0284c7]/25 text-[#7dd3fc] border border-[#38bdf8]/40",
    },
  ];

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {cards.map((c) => {
          const meta = BEAT_SECTIONS_META[c.id];
          const isActive = activeSection === c.id;
          return (
            <button
              key={c.id}
              type="button"
              id={`sector-tab-${c.id}`}
              onClick={() => handleChoose(c.id)}
              aria-pressed={isActive}
              className={`group relative flex flex-col justify-between rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                compact ? "p-4" : "p-5 sm:p-6"
              } ${
                isActive
                  ? c.accentRing
                  : "border-slate-800/90 bg-[#0b111d]/80 hover:border-slate-700 hover:bg-[#0f1728]"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-slate-400">
                  <span
                    className={`h-2 w-2 rounded-full transition ${
                      isActive ? c.accentDot : "bg-slate-600"
                    }`}
                  />
                  {meta.code}
                </span>

                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                    isActive
                      ? c.accentBadge
                      : "bg-slate-900 text-slate-400 border border-slate-800"
                  }`}
                >
                  {c.count > 0
                    ? `${c.count} ${c.count === 1 ? "instrumental" : "beats"}`
                    : "Sala exclusiva"}
                </span>
              </div>

              <div className={compact ? "mt-2.5" : "mt-3.5"}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display-upper text-xl sm:text-2xl font-bold text-white">
                    {meta.label}
                  </h3>
                  <span
                    className={`text-xs font-semibold transition ${
                      isActive
                        ? "text-[#7dd3fc]"
                        : "text-slate-500 group-hover:text-slate-300"
                    }`}
                  >
                    {isActive ? "Escuchando este sector" : "Entrar →"}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  {meta.tagline}
                </p>
                {!compact && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-400/90">
                    {meta.description}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <p className="flex items-center justify-center gap-2 text-center font-mono text-[11px] text-slate-400/80">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
        <span>
          Salas separadas: el reproductor solo avanza dentro del sector elegido
          para no mezclar estilos.
        </span>
      </p>
    </div>
  );
}
