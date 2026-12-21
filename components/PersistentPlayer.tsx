"use client";

import React from "react";
import { useMarketplace } from "./MarketplaceProvider";
import {
  BEAT_SECTIONS_META,
  getBeatLicensePrice,
  getBeatSection,
} from "@/lib/types";

function formatClock(seconds: number): string {
  if (!seconds || !Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function PersistentPlayer() {
  const {
    catalog,
    currentBeat,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    togglePlay,
    playNext,
    playPrev,
    seekTo,
    setVolume,
    toggleMute,
    openLicenseModal,
  } = useMarketplace();

  if (!currentBeat) return null;

  const baseLicense = catalog.licenses[0];
  const minPrice = baseLicense
    ? getBeatLicensePrice(currentBeat, baseLicense)
    : 24;
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const beatSection = getBeatSection(currentBeat);
  const sectionMeta = BEAT_SECTIONS_META[beatSection];

  return (
    <div
      id="persistent-studio-player"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-[#070b14]/95 backdrop-blur-2xl shadow-[0_-16px_44px_rgba(0,0,0,0.9)]"
    >
      {/* Top cobalt-to-cyan scrub rail */}
      <div
        role="slider"
        aria-label="Progreso del beat"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration || 100)}
        aria-valuenow={Math.round(currentTime)}
        tabIndex={0}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(
            0,
            Math.min(1, (e.clientX - rect.left) / rect.width)
          );
          seekTo(ratio * (duration || 0));
        }}
        className="group relative h-1.5 w-full cursor-pointer bg-slate-800/90 hover:h-2.5 transition-all"
      >
        <div
          className="h-full bg-gradient-to-r from-[#2563eb] to-[#38bdf8] transition-all duration-100"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-4 py-3 md:px-8">
        {/* Track Info + Isolated Sector Pill */}
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[10px] border border-slate-700/80 bg-[#0f1624]">
            <img
              src={currentBeat.coverUrl}
              alt={currentBeat.title}
              className="h-full w-full object-cover"
            />
            {isPlaying && (
              <div className="absolute inset-0 flex items-end justify-center gap-0.5 bg-black/55 pb-1.5">
                <span className="eq-bar-1 h-3.5 w-1 rounded-sm bg-[#38bdf8]" />
                <span className="eq-bar-2 h-4 w-1 rounded-sm bg-[#60a5fa]" />
                <span className="eq-bar-3 h-3 w-1 rounded-sm bg-[#2563eb]" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-bold tracking-wide text-white">
                {currentBeat.title}
              </p>
              <span
                className={`hidden sm:inline-block shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${
                  beatSection === "rock-indie"
                    ? "bg-[#0284c7]/25 text-[#7dd3fc] border border-[#38bdf8]/35"
                    : "bg-[#2563eb]/25 text-[#93c5fd] border border-[#3b82f6]/35"
                }`}
              >
                {sectionMeta.shortLabel}
              </span>
            </div>
            <p className="truncate text-xs text-slate-400">
              {currentBeat.genre} · {currentBeat.bpm} BPM · {currentBeat.key}
            </p>
          </div>
        </div>

        {/* Transport Controls */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            id="player-prev-btn"
            onClick={playPrev}
            aria-label="Anterior en este sector"
            title={`Anterior (${sectionMeta.label})`}
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
              <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
            </svg>
          </button>

          <button
            type="button"
            id="player-toggle-btn"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pausar" : "Reproducir"}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#06090f] hover:bg-[#38bdf8] hover:text-[#06090f] transition cursor-pointer shadow-lg"
          >
            {isPlaying ? (
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5 translate-x-0.5"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            id="player-next-btn"
            onClick={playNext}
            aria-label="Siguiente en este sector"
            title={`Siguiente (${sectionMeta.label})`}
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
              <path d="m6 18 8.5-6L6 6v12zM16 6v12h2V6h-2z" />
            </svg>
          </button>

          <span className="hidden md:inline-block font-mono text-xs text-slate-400 min-w-[84px]">
            {formatClock(currentTime)} / {formatClock(duration)}
          </span>
        </div>

        {/* Volume & Cobalt Buy CTA */}
        <div className="flex flex-1 items-center justify-end gap-3">
          <div className="hidden lg:flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Activar sonido" : "Silenciar"}
              className="text-[11px] font-mono text-slate-400 hover:text-white cursor-pointer"
            >
              {isMuted || volume === 0 ? "MUTE" : "VOL"}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volumen"
              className="studio-range w-24 cursor-pointer"
            />
          </div>

          {!currentBeat.soldOut && (
            <button
              type="button"
              id="player-license-cta"
              onClick={() => openLicenseModal(currentBeat)}
              className="btn-cobalt px-5 py-2 text-xs sm:text-sm cursor-pointer whitespace-nowrap"
            >
              Licenciar · ${minPrice}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
