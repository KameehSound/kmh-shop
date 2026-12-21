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
    <main className="stage-spotlight-hero min-h-screen bg-black pb-24 pt-28 sm:pt-36">
      <div className="mx-auto max-w-[1120px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end pb-10 border-b border-white/10">
          <div>
            <span className="section-dash" />
            <h1 className="font-display-upper mt-4 text-4xl font-black sm:text-6xl">
              <span className="text-white">DALE PLAY. </span>
              <span className="text-white/48">MIS TRABAJOS.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-white/55">
              Selección oficial de {catalog.portfolio.length} lanzamientos
              producidos, mezclados y masterizados por Kameeh (+600.000
              reproducciones).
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
                      ? "bg-[#c2021f] text-white"
                      : "bg-[#141414] text-white/55 border border-white/10 hover:text-white"
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <ReleaseTapeCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </main>
  );
}