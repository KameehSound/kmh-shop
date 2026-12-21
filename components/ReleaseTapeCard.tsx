"use client";

import React, { useState } from "react";
import type { PortfolioItem } from "@/lib/types";

export function ReleaseTapeCard({ item }: { item: PortfolioItem }) {
  const [playing, setPlaying] = useState(false);

  // Extract clean track title for the tilted top glass tape ribbon
  const parts = item.title.split(" - ");
  const trackLabel =
    parts.length > 1 ? parts.slice(1).join(" - ") : item.title;
  const artistName = parts.length > 1 ? parts[0] : "Kameeh";

  return (
    <article className="release-card group relative flex flex-col pt-3">
      {/* Tilted Frosted-Glass Tape Ribbon overlapping top edge (Crivas "DALE PLAY" signature) */}
      <div className="tape-ribbon pointer-events-none absolute top-0 left-4 z-20 max-w-[85%] -rotate-2 truncate rounded-[6px] border border-white/20 bg-[#161616]/80 backdrop-blur-md px-3.5 py-1.5 font-display-upper text-xs sm:text-sm font-black tracking-wide text-white shadow-lg transition duration-300 group-hover:-rotate-1 group-hover:bg-white group-hover:text-black group-hover:border-white">
        {trackLabel}
      </div>

      {/* Square Artwork / Inline Video Frame */}
      <div className="relative aspect-square w-full overflow-hidden rounded-[10px] bg-[#141414] border border-white/10">
        {playing ? (
          <iframe
            className="h-full w-full"
            src={`https://www.youtube.com/embed/${item.videoId}?autoplay=1`}
            title={item.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Reproducir ${item.title}`}
            className="relative block h-full w-full cursor-pointer text-left"
          >
            <img
              src={`https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg`}
              alt={item.title}
              className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/20 transition duration-300 group-hover:bg-black/60" />

            {/* Views pill */}
            <span className="absolute bottom-3 right-3 rounded-full bg-black/75 backdrop-blur-md border border-white/15 px-2.5 py-0.5 font-mono text-[11px] text-white/90">
              {item.views} views
            </span>

            {/* Center Hover Play Reveal */}
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-0 transition duration-300 group-hover:opacity-100">
              <span className="flex h-13 w-13 items-center justify-center rounded-full bg-white text-black text-base font-bold shadow-2xl">
                ▶
              </span>
              <span className="text-xs font-medium tracking-wide text-white">
                Escuchar lanzamiento
              </span>
            </span>
          </button>
        )}
      </div>

      {/* Role & Artist Credits underneath */}
      <div className="mt-3 flex items-baseline justify-between gap-2 px-0.5">
        <p className="truncate text-sm font-medium text-white/85">
          {artistName}
        </p>
        <p className="shrink-0 text-xs text-white/45">{item.role}</p>
      </div>
    </article>
  );
}
