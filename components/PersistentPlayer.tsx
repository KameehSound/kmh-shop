"use client";

import React from "react";
import { useMarketplace } from "./MarketplaceProvider";
import {
  BEAT_ROOMS_META,
  getBeatLicensePrice,
  getBeatRoom,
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
  const roomLabel = BEAT_ROOMS_META[getBeatRoom(currentBeat)].label;

  return (
    <div
      id="persistent-studio-player"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/15 bg-[#0a0a0a]/95 backdrop-blur-2xl shadow-[0_-16px_44px_rgba(0,0,0,0.9)]"
    >
      {/* Top crimson scrub rail */}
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
        className="group relative h-1.5 w-full cursor-pointer bg-white/10 hover:h-2.5 transition-all"
      >
        <div
          className="h-full bg-[#c2021f] transition-all duration-100"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-4 py-3 md:px-8">
        {/* Track Info */}
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[8px] border border-white/15 bg-[#141414]">
            <img
              src={currentBeat.coverUrl}
              alt={currentBeat.title}
              className="h-full w-full object-cover"
            />
            {isPlaying && (
              <div className="absolute inset-0 flex items-end justify-center gap-0.5 bg-black/55 pb-1.5">
                <span className="eq-bar-1 h-3.5 w-1 rounded-sm bg-[#c2021f]" />
                <span className="eq-bar-2 h-4 w-1 rounded-sm bg-[#c2021f]" />
                <span className="eq-bar-3 h-3 w-1 rounded-sm bg-[#c2021f]" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-bold uppercase tracking-wide text-white">
                {currentBeat.title}
              </p>
              <span className="hidden sm:inline-block shrink-0 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] uppercase text-white/75">
                {roomLabel}
              </span>
            </div>
            <p className="truncate text-xs text-white/50">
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
            aria-label="Anterior"
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white transition cursor-pointer"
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
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-black hover:bg-[#c2021f] hover:text-white transition cursor-pointer shadow-lg"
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
            aria-label="Siguiente"
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
              <path d="m6 18 8.5-6L6 6v12zM16 6v12h2V6h-2z" />
            </svg>
          </button>

          <span className="hidden md:inline-block font-mono text-xs text-white/45 min-w-[84px]">
            {formatClock(currentTime)} / {formatClock(duration)}
          </span>
        </div>

        {/* Volume & Crimson Buy CTA */}
        <div className="flex flex-1 items-center justify-end gap-3">
          <div className="hidden lg:flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Activar sonido" : "Silenciar"}
              className="text-[11px] font-mono text-white/50 hover:text-white cursor-pointer"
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
              className="btn-crimson px-5 py-2 text-xs sm:text-sm cursor-pointer whitespace-nowrap"
            >
              Licenciar · ${minPrice}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
