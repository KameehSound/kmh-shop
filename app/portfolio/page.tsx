"use client";

import React, { useMemo, useState } from "react";
import { useMarketplace } from "@/components/MarketplaceProvider";
import type { PortfolioItem } from "@/lib/types";

function CreditVideoCard({ item }: { item: PortfolioItem }) {
  const [playing, setPlaying] = useState(false);

  return (
    <article className="studio-panel studio-panel-interactive overflow-hidden rounded-2xl p-4 sm:p-5">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#0d0d11]">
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
            className="group relative block h-full w-full cursor-pointer text-left"
          >
            <img
              src={`https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg`}
              alt={item.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/35 group-hover:bg-black/15 transition" />
            <span className="absolute top-3 right-3 rounded-full bg-black/75 backdrop-blur-md border border-[rgba(244,239,230,0.14)] px-2.5 py-1 font-mono text-[11px] text-[#f4efe6]">
              {item.views} views
            </span>
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f4efe6] text-[#09090b] shadow-2xl transition group-hover:scale-110 group-hover:bg-[#d4a853]">
                ▶
              </span>
            </span>
          </button>
        )}
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#f4efe6]">
            {item.title}
          </h2>
          <p className="mt-1 text-xs font-medium text-[#d4a853]">{item.role}</p>
        </div>
      </div>
    </article>
  );
}

export default function PortfolioPage() {
  const { catalog } = useMarketplace();
  const [roleFilter, setRoleFilter] = useState("Todos");

  const roles = useMemo(() => {
    const unique = Array.from(new Set(catalog.portfolio.map((p) => p.role)));
    return ["Todos", ...unique];
  }, [catalog.portfolio]);

  const filtered = useMemo(() => {
    if (roleFilter === "Todos") return catalog.portfolio;
    return catalog.portfolio.filter((p) => p.role === roleFilter);
  }, [catalog.portfolio, roleFilter]);

  return (
    <main className="mx-auto max-w-7xl px-6 pb-24 pt-32 md:px-8 md:pt-36">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[rgba(244,239,230,0.08)]">
        <div>
          <span className="mono-label text-[#d4a853]">
            DISCOGRAFÍA & CRÉDITOS
          </span>
          <h1 className="display-heading mt-2 text-3xl font-bold text-[#f4efe6] sm:text-5xl">
            Portfolio de Producción
          </h1>
          <p className="mt-3 max-w-xl text-sm sm:text-base text-[#a8a196]">
            Selección oficial de lanzamientos producidos, mezclados y
            masterizados por Kameeh para artistas de la escena urbana.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {roles.map((role) => {
            const active = roleFilter === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-[#d4a853] text-[#09090b] font-semibold"
                    : "bg-[#141419] text-[#a8a196] border border-[rgba(244,239,230,0.08)] hover:text-[#f4efe6]"
                }`}
              >
                {role}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <CreditVideoCard key={item.id} item={item} />
        ))}
      </div>
    </main>
  );
}