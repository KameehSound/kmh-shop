"use client";

import React, { useState } from "react";
import type { PortfolioItem } from "@/lib/types";

export function ReleaseTapeCard({ item }: { item: PortfolioItem }) {
  const [playing, setPlaying] = useState(false);

  const parts = item.title.split(" - ");
  const trackLabel =
    parts.length > 1 ? parts.slice(1).join(" - ") : item.title;
  const artistName = parts.length > 1 ? parts[0] : "Kameeh";

  return (
    <article className="kmh-card group flex flex-col overflow-hidden p-3.5 transition duration-300 hover:border-[#38bdf8]/45">
      {/* Studio Master Metadata Strip (replaces Crivas tilted tape sticker) */}
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#7dd3fc]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
          {item.role}
        </span>
        <span className="rounded-full bg-slate-900/90 border border-slate-800 px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
          {item.views} plays
        </span>
      </div>

      {/* Square Artwork / Inline Video Frame */}
      <div className="relative aspect-square w-full overflow-hidden rounded-[12px] bg-[#070b14] border border-slate-800/80">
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
              className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06090f]/85 via-black/20 to-transparent transition duration-300 group-hover:bg-[#06090f]/60" />

            {/* Bottom-left Play Trigger */}
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-[#06090f]/85 backdrop-blur-md border border-slate-700/80 pl-1.5 pr-3.5 py-1.5 text-xs font-medium text-white transition group-hover:border-[#38bdf8] group-hover:bg-[#2563eb]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#06090f] text-xs font-bold">
                ▶
              </span>
              <span>Escuchar</span>
            </span>
          </button>
        )}
      </div>

      {/* Track & Artist Credits */}
      <div className="mt-3.5 px-1">
        <h3 className="font-display-upper truncate text-base font-bold text-white group-hover:text-[#7dd3fc] transition">
          {trackLabel}
        </h3>
        <p className="mt-0.5 truncate text-xs text-slate-400">{artistName}</p>
      </div>
    </article>
  );
}
