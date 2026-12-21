"use client";

import React, { useMemo, useState } from "react";
import { useMarketplace } from "@/components/MarketplaceProvider";
import { ReleaseTapeCard } from "@/components/ReleaseTapeCard";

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
    <main className="kameeh-hero-atmosphere min-h-screen bg-[#06090f] pb-24 pt-28 sm:pt-36">
      <div className="mx-auto max-w-[1160px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end pb-10 border-b border-slate-800">
          <div>
            <span className="section-tag">CRÉDITOS DE ESTUDIO</span>
            <h1 className="font-display-upper mt-3 text-4xl font-bold sm:text-6xl">
              <span className="text-white">TRABAJOS </span>
              <span className="text-slate-400">PUBLICADOS.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-slate-400">
              Selección oficial de {catalog.portfolio.length} lanzamientos
              producidos, mezclados y masterizados por Kameeh (+600.000
              reproducciones en plataformas).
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
                  className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                    active
                      ? "bg-[#2563eb] text-white shadow-[0_0_16px_rgba(37,99,235,0.45)]"
                      : "bg-[#0f1728] text-slate-400 border border-slate-800 hover:text-white"
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <ReleaseTapeCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </main>
  );
}