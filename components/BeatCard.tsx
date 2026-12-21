"use client";

import React, { useMemo } from "react";
import { type Beat, getBeatLicensePrice } from "@/lib/types";
import { useMarketplace } from "./MarketplaceProvider";

function generateWaveformBars(seedStr: string, count = 36): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    hash ^= i + 17;
    hash = Math.imul(hash, 16777619);
    const normalized = ((hash >>> 0) % 72) + 24; // 24% .. 95%
    bars.push(normalized);
  }
  return bars;
}

export function BeatCard({
  beat,
  index,
  variant = "row",
}: {
  beat: Beat;
  index?: number;
  variant?: "row" | "card";
}) {
  const {
    catalog,
    currentBeat,
    isPlaying,
    currentTime,
    duration,
    playBeat,
    seekTo,
    openLicenseModal,
    cart,
  } = useMarketplace();

  const isCurrent = currentBeat?.id === beat.id;
  const activePlaying = isCurrent && isPlaying;
  const progressRatio =
    isCurrent && duration > 0 ? Math.min(1, currentTime / duration) : 0;

  const inCartItem = cart.find((c) => c.beatId === beat.id);
  const inCartLicense = inCartItem
    ? catalog.licenses.find((l) => l.id === inCartItem.licenseId)
    : null;

  const minPrice = useMemo(() => {
    const tiers = beat.exclusiveOnly
      ? catalog.licenses.filter((l) => l.id === "exclusive")
      : catalog.licenses;
    if (tiers.length === 0) return 24;
    return Math.min(...tiers.map((t) => getBeatLicensePrice(beat, t)));
  }, [beat, catalog.licenses]);

  const bars = useMemo(() => generateWaveformBars(beat.id, 34), [beat.id]);

  if (variant === "card") {
    return (
      <article className="studio-panel studio-panel-interactive group flex flex-col overflow-hidden rounded-2xl">
        <div className="relative aspect-square w-full overflow-hidden bg-[#141419]">
          <img
            src={beat.coverUrl}
            alt={beat.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

          {/* Top badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="rounded-full bg-black/70 backdrop-blur-md border border-[rgba(244,239,230,0.14)] px-2.5 py-1 text-[11px] font-medium text-[#f4efe6]">
              {beat.genre}
            </span>
            {beat.soldOut ? (
              <span className="rounded-full bg-red-950/90 border border-red-400/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-red-200">
                Vendido
              </span>
            ) : beat.exclusiveOnly ? (
              <span className="rounded-full bg-[#d4a853] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#09090b]">
                Exclusivo
              </span>
            ) : null}
          </div>

          {/* Center Play Button */}
          <button
            type="button"
            onClick={() => playBeat(beat)}
            aria-label={
              activePlaying ? `Pausar ${beat.title}` : `Escuchar ${beat.title}`
            }
            className={`absolute bottom-3.5 left-3.5 flex h-12 w-12 items-center justify-center rounded-full transition cursor-pointer shadow-xl ${
              activePlaying
                ? "bg-[#d4a853] text-[#09090b]"
                : "bg-[#f4efe6] text-[#09090b] hover:bg-[#d4a853]"
            }`}
          >
            {activePlaying ? "❚❚" : "▶"}
          </button>

          <div className="absolute bottom-3.5 right-3.5 rounded-lg bg-black/75 backdrop-blur-md px-2.5 py-1 font-mono text-[11px] text-[#f4efe6]/90 border border-[rgba(244,239,230,0.1)]">
            {beat.bpm} BPM • {beat.key}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <h3 className="text-lg font-bold text-[#f4efe6]">{beat.title}</h3>
            {beat.tags?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {beat.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[rgba(244,239,230,0.05)] px-2 py-0.5 text-[11px] text-[#a8a196]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-2 pt-4 border-t border-[rgba(244,239,230,0.07)]">
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[#706a60]">
                Desde
              </span>
              <span className="text-base font-bold text-[#d4a853]">
                ${minPrice}{" "}
                <span className="text-xs font-normal text-[#a8a196]">
                  {catalog.settings.currencyLabel}
                </span>
              </span>
            </div>

            {beat.soldOut ? (
              <span className="rounded-full bg-[rgba(244,239,230,0.06)] px-4 py-2 text-xs text-[#706a60]">
                No disponible
              </span>
            ) : (
              <button
                type="button"
                onClick={() => openLicenseModal(beat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition ${
                  inCartLicense
                    ? "bg-[#1f1d17] text-[#d4a853] border border-[#d4a853]/50"
                    : "btn-gold"
                }`}
              >
                {inCartLicense
                  ? `✓ ${inCartLicense.shortName} en carrito`
                  : "+ Licenciar"}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  // Default: Pro Studio Horizontal Track Row
  return (
    <article
      className={`group flex flex-col md:flex-row md:items-center gap-4 rounded-2xl p-3.5 sm:p-4 transition border ${
        isCurrent
          ? "bg-[#181715] border-[#d4a853]/45"
          : "bg-[#121216] border-[rgba(244,239,230,0.07)] hover:border-[rgba(244,239,230,0.18)] hover:bg-[#15151a]"
      }`}
    >
      {/* Left: Index + Cover + Play + Title */}
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        {typeof index === "number" && (
          <span className="hidden sm:inline-block w-6 text-center font-mono text-xs text-[#706a60]">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}

        <button
          type="button"
          onClick={() => playBeat(beat)}
          aria-label={
            activePlaying ? `Pausar ${beat.title}` : `Escuchar ${beat.title}`
          }
          className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[rgba(244,239,230,0.12)] cursor-pointer"
        >
          <img
            src={beat.coverUrl}
            alt={beat.title}
            className="h-full w-full object-cover"
          />
          <span
            className={`absolute inset-0 flex items-center justify-center transition ${
              activePlaying
                ? "bg-black/60 text-[#d4a853]"
                : "bg-black/35 text-[#f4efe6] opacity-90 group-hover:bg-black/55"
            }`}
          >
            {activePlaying ? "❚❚" : "▶"}
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-base font-semibold text-[#f4efe6]">
              {beat.title}
            </h3>
            {beat.exclusiveOnly && (
              <span className="rounded bg-[#d4a853]/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#d4a853]">
                Exclusivo
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#a8a196]">
            <span className="text-[#d4a853] font-medium">{beat.genre}</span>
            <span className="font-mono">{beat.bpm} BPM</span>
            <span className="font-mono text-[#706a60]">{beat.key}</span>
          </div>
        </div>
      </div>

      {/* Middle: Interactive Studio Waveform */}
      <div
        onClick={(e) => {
          if (!isCurrent) {
            playBeat(beat);
            return;
          }
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(
            0,
            Math.min(1, (e.clientX - rect.left) / rect.width)
          );
          seekTo(ratio * (duration || 0));
        }}
        title="Click para reproducir o adelantar"
        className="hidden lg:flex h-10 w-60 xl:w-72 shrink-0 cursor-pointer items-center gap-[3px] px-2"
      >
        {bars.map((heightPct, idx) => {
          const barRatio = idx / bars.length;
          const filled = isCurrent && barRatio <= progressRatio;
          return (
            <span
              key={idx}
              style={{ height: `${heightPct}%` }}
              className={`flex-1 rounded-full transition-colors ${
                filled
                  ? "bg-[#d4a853]"
                  : "bg-[rgba(244,239,230,0.14)] group-hover:bg-[rgba(244,239,230,0.24)]"
              }`}
            />
          );
        })}
      </div>

      {/* Tags */}
      <div className="hidden xl:flex items-center gap-1.5 shrink-0">
        {beat.tags?.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-[rgba(244,239,230,0.05)] border border-[rgba(244,239,230,0.06)] px-2.5 py-1 text-[11px] text-[#a8a196]"
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Right: License / Buy Button */}
      <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-[rgba(244,239,230,0.06)]">
        <span className="md:hidden font-mono text-xs text-[#a8a196]">
          Desde ${minPrice} {catalog.settings.currencyLabel}
        </span>

        {beat.soldOut ? (
          <span className="rounded-full bg-[rgba(244,239,230,0.06)] px-4 py-2 text-xs font-medium text-[#706a60]">
            Vendido
          </span>
        ) : (
          <button
            type="button"
            id={`buy-beat-${beat.id}`}
            onClick={() => openLicenseModal(beat)}
            className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer transition whitespace-nowrap ${
              inCartLicense
                ? "bg-[#1f1d17] text-[#d4a853] border border-[#d4a853]/50"
                : "btn-gold"
            }`}
          >
            {inCartLicense
              ? `✓ ${inCartLicense.shortName} ($${getBeatLicensePrice(
                  beat,
                  inCartLicense
                )})`
              : `+ $${minPrice}`}
          </button>
        )}
      </div>
    </article>
  );
}
