"use client";

import React, { useMemo } from "react";
import {
  type Beat,
  getBeatLicensePrice,
  getBeatSection,
} from "@/lib/types";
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
    const normalized = ((hash >>> 0) % 72) + 24;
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
  const isRockIndie = getBeatSection(beat) === "rock-indie";

  if (variant === "card") {
    return (
      <article className="kmh-card group flex flex-col overflow-hidden p-3 transition duration-300 hover:border-slate-600/80">
        <div className="relative aspect-square w-full overflow-hidden rounded-[12px] bg-[#070b14]">
          <img
            src={beat.coverUrl}
            alt={beat.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06090f]/90 via-black/15 to-transparent" />

          {/* Top badges */}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#06090f]/80 backdrop-blur-md border border-slate-700/80 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-100">
              {beat.genre}
            </span>
            {beat.soldOut ? (
              <span className="rounded-full bg-slate-950/90 border border-slate-700 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Vendido
              </span>
            ) : beat.exclusiveOnly ? (
              <span className="rounded-full bg-[#2563eb] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Exclusivo
              </span>
            ) : null}
          </div>

          {/* Play Button */}
          <button
            type="button"
            onClick={() => playBeat(beat)}
            aria-label={
              activePlaying ? `Pausar ${beat.title}` : `Escuchar ${beat.title}`
            }
            className={`absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-full transition cursor-pointer shadow-xl ${
              activePlaying
                ? "bg-[#2563eb] text-white"
                : "bg-white text-[#06090f] hover:bg-[#38bdf8] hover:text-[#06090f]"
            }`}
          >
            {activePlaying ? "❚❚" : "▶"}
          </button>

          <div className="absolute bottom-3 right-3 rounded-[6px] bg-[#06090f]/80 backdrop-blur-md px-2 py-1 font-mono text-[11px] text-slate-200 border border-slate-700/70">
            {beat.bpm} BPM
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between pt-3.5 px-1 pb-1">
          <div>
            <h3 className="font-display-upper text-base font-bold text-white truncate">
              {beat.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">{beat.key}</p>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-800">
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                Desde
              </span>
              <span className="text-base font-bold text-white">
                ${minPrice}{" "}
                <span className="text-[11px] font-normal text-slate-400">
                  {catalog.settings.currencyLabel}
                </span>
              </span>
            </div>

            {beat.soldOut ? (
              <span className="rounded-full bg-slate-800/70 px-4 py-2 text-xs text-slate-400">
                Agotado
              </span>
            ) : (
              <button
                type="button"
                onClick={() => openLicenseModal(beat)}
                className={`px-4 py-2 text-xs font-semibold cursor-pointer transition ${
                  inCartLicense
                    ? "rounded-full bg-white text-[#06090f]"
                    : "btn-cobalt"
                }`}
              >
                {inCartLicense
                  ? `✓ ${inCartLicense.shortName}`
                  : "+ Licenciar"}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group flex flex-col md:flex-row md:items-center gap-4 rounded-[14px] p-3 sm:p-3.5 transition border ${
        isCurrent
          ? "bg-[#111e36] border-[#38bdf8]/60 shadow-[0_0_24px_-8px_rgba(56,189,248,0.35)]"
          : "bg-[#0d1422] border-slate-800/90 hover:border-slate-600/80 hover:bg-[#111a2c]"
      }`}
    >
      {/* Left: Index + Cover + Play + Title */}
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        {typeof index === "number" && (
          <span className="hidden sm:inline-block w-6 text-center font-mono text-xs text-slate-500">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}

        <button
          type="button"
          onClick={() => playBeat(beat)}
          aria-label={
            activePlaying ? `Pausar ${beat.title}` : `Escuchar ${beat.title}`
          }
          className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[10px] border border-slate-700/80 cursor-pointer"
        >
          <img
            src={beat.coverUrl}
            alt={beat.title}
            className="h-full w-full object-cover"
          />
          <span
            className={`absolute inset-0 flex items-center justify-center transition ${
              activePlaying
                ? "bg-[#2563eb]/85 text-white"
                : "bg-black/45 text-white opacity-90 group-hover:bg-[#2563eb]/75"
            }`}
          >
            {activePlaying ? "❚❚" : "▶"}
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-display-upper truncate text-base font-bold text-white tracking-tight">
              {beat.title}
            </h3>
            {beat.exclusiveOnly && (
              <span className="rounded bg-[#2563eb] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                Exclusivo
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
            <span
              className={`font-medium ${
                isRockIndie ? "text-[#7dd3fc]" : "text-[#93c5fd]"
              }`}
            >
              {beat.genre}
            </span>
            <span>·</span>
            <span className="font-mono">{beat.bpm} BPM</span>
            <span>·</span>
            <span className="font-mono">{beat.key}</span>
          </div>
        </div>
      </div>

      {/* Middle: Interactive Cobalt/Cyan Studio Waveform */}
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
        className="hidden lg:flex h-10 w-56 xl:w-68 shrink-0 cursor-pointer items-center gap-[3px] px-2"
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
                  ? "bg-gradient-to-t from-[#2563eb] to-[#38bdf8]"
                  : "bg-slate-700/60 group-hover:bg-slate-600"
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
            className="rounded-full bg-slate-900/90 border border-slate-800 px-2.5 py-1 text-[11px] text-slate-400"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Right: License / Buy Button */}
      <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800/80">
        <span className="md:hidden font-mono text-xs text-slate-400">
          Desde ${minPrice} {catalog.settings.currencyLabel}
        </span>

        {beat.soldOut ? (
          <span className="rounded-full bg-slate-800/70 px-4 py-2 text-xs font-medium text-slate-400">
            Vendido
          </span>
        ) : (
          <button
            type="button"
            id={`buy-beat-${beat.id}`}
            onClick={() => openLicenseModal(beat)}
            className={`px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer transition whitespace-nowrap ${
              inCartLicense
                ? "rounded-full bg-white text-[#06090f]"
                : "btn-cobalt"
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
