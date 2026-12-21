"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMarketplace } from "@/components/MarketplaceProvider";
import { BeatCard } from "@/components/BeatCard";
import { RoomTabs } from "@/components/RoomTabs";
import { BEAT_ROOMS_META, getBeatLicensePrice } from "@/lib/types";

type BpmFilter = "all" | "slow" | "mid" | "fast";
type SortMode = "featured" | "newest" | "bpm-asc" | "bpm-desc" | "price-asc";

function RoomQuerySync() {
  const searchParams = useSearchParams();
  const { setActiveRoom } = useMarketplace();

  useEffect(() => {
    const param = searchParams.get("sala");
    if (param === "trap" || param === "rnb" || param === "indie-rock") {
      setActiveRoom(param);
    }
  }, [searchParams, setActiveRoom]);

  return null;
}

export default function BeatsMarketplacePage() {
  const { catalog, activeRoom, roomBeats, openCart, resolvedCart } =
    useMarketplace();

  const [query, setQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("Todos");
  const [bpmFilter, setBpmFilter] = useState<BpmFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [viewMode, setViewMode] = useState<"row" | "card">("row");

  useEffect(() => {
    setSelectedGenre("Todos");
    setQuery("");
    setBpmFilter("all");
  }, [activeRoom]);

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const b of roomBeats) {
      if (b.genre) set.add(b.genre);
    }
    return ["Todos", ...Array.from(set)];
  }, [roomBeats]);

  const filteredBeats = useMemo(() => {
    const q = query.trim().toLowerCase();
    const baseLicense = catalog.licenses[0];

    const list = roomBeats.filter((beat) => {
      if (selectedGenre !== "Todos" && beat.genre !== selectedGenre) {
        return false;
      }

      if (bpmFilter === "slow" && beat.bpm >= 118) return false;
      if (bpmFilter === "mid" && (beat.bpm < 118 || beat.bpm > 138))
        return false;
      if (bpmFilter === "fast" && beat.bpm <= 138) return false;

      if (q) {
        const haystack = [
          beat.title,
          beat.genre,
          beat.key,
          String(beat.bpm),
          ...(beat.tags || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return list.sort((a, b) => {
      if (sortMode === "featured") {
        if (Boolean(a.featured) !== Boolean(b.featured)) {
          return a.featured ? -1 : 1;
        }
        return 0;
      }
      if (sortMode === "newest") {
        return (
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
        );
      }
      if (sortMode === "bpm-asc") return a.bpm - b.bpm;
      if (sortMode === "bpm-desc") return b.bpm - a.bpm;
      if (sortMode === "price-asc" && baseLicense) {
        return (
          getBeatLicensePrice(a, baseLicense) -
          getBeatLicensePrice(b, baseLicense)
        );
      }
      return 0;
    });
  }, [
    bpmFilter,
    catalog.licenses,
    query,
    roomBeats,
    selectedGenre,
    sortMode,
  ]);

  const roomMeta = BEAT_ROOMS_META[activeRoom];

  return (
    <main className="stage-spotlight-hero min-h-screen bg-black pb-24 pt-28 sm:pt-36">
      <Suspense fallback={null}>
        <RoomQuerySync />
      </Suspense>

      <div className="mx-auto max-w-[1160px] px-5 md:px-8">
        {/* Centered Studio Stage Header */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="section-dash" />
          <h1 className="font-display-upper mt-4 text-4xl font-black sm:text-6xl">
            <span className="text-white">BEAT STORE. </span>
            <span className="text-white/48">CATÁLOGO OFICIAL.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-white/55">
            Elegí entre las salas aisladas de <strong className="text-white">Trap</strong>,{" "}
            <strong className="text-white">R&amp;B</strong> e{" "}
            <strong className="text-white">Indie / Rock</strong>. El reproductor
            solo pasa tracks de la sala activa para no mezclar estilos.
          </p>

          {catalog.promo?.enabled && (
            <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/[0.05] px-5 py-2 text-xs text-white/85 backdrop-blur-md">
              <span className="rounded-full bg-[#c2021f] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                {catalog.promo.title}
              </span>
              <span>{catalog.promo.subtitle}</span>
              {resolvedCart.length > 0 && (
                <button
                  type="button"
                  onClick={openCart}
                  className="font-semibold text-white underline decoration-[#c2021f] underline-offset-4 cursor-pointer"
                >
                  Ver carrito ({resolvedCart.length}) →
                </button>
              )}
            </div>
          )}
        </div>

        {/* 3 Isolated Rooms Selector */}
        <div className="mt-12">
          <RoomTabs />
        </div>

        {roomBeats.length === 0 ? (
          <div className="crivas-card mt-4 p-10 sm:p-14 text-center">
            <span className="rounded-full bg-[#c2021f] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              {roomMeta.label}
            </span>
            <h2 className="font-display-upper mt-4 text-2xl sm:text-3xl font-black text-white">
              {roomMeta.emptyTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-white/55 leading-relaxed">
              {roomMeta.emptyDescription}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/contacto?servicio=Beat%20Personalizado"
                className="btn-crimson px-6 py-3 text-xs sm:text-sm"
              >
                Encargar instrumental {roomMeta.label} a medida →
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Filter & Search Console */}
            <div className="crivas-card mt-4 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
                  <input
                    type="search"
                    id="beats-search-input"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Buscar en ${roomMeta.label} por nombre, BPM, escala o tag...`}
                    className="w-full rounded-[8px] bg-[#1e1e1e] border border-white/10 pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
                  />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-white/40"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                </div>

                <select
                  id="beats-bpm-select"
                  aria-label="Filtrar por tempo BPM"
                  value={bpmFilter}
                  onChange={(e) => setBpmFilter(e.target.value as BpmFilter)}
                  className="rounded-[8px] bg-[#1e1e1e] border border-white/10 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                >
                  <option value="all">Todos los BPM</option>
                  <option value="slow">Smooth (&lt; 118 BPM)</option>
                  <option value="mid">Mid Tempo (118 – 138 BPM)</option>
                  <option value="fast">Fast / Double Time (139+ BPM)</option>
                </select>

                <select
                  id="beats-sort-select"
                  aria-label="Ordenar catálogo"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="rounded-[8px] bg-[#1e1e1e] border border-white/10 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                >
                  <option value="featured">Orden: Destacados</option>
                  <option value="newest">Orden: Más recientes</option>
                  <option value="bpm-asc">BPM: Menor a Mayor</option>
                  <option value="bpm-desc">BPM: Mayor a Menor</option>
                  <option value="price-asc">Precio: Menor a Mayor</option>
                </select>

                <div className="flex rounded-[8px] bg-[#1e1e1e] p-1 border border-white/10 self-start lg:self-auto">
                  <button
                    type="button"
                    id="view-mode-row-btn"
                    onClick={() => setViewMode("row")}
                    className={`rounded-[6px] px-3.5 py-2 text-xs font-bold uppercase cursor-pointer transition ${
                      viewMode === "row"
                        ? "bg-white text-black"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    Lista
                  </button>
                  <button
                    type="button"
                    id="view-mode-card-btn"
                    onClick={() => setViewMode("card")}
                    className={`rounded-[6px] px-3.5 py-2 text-xs font-bold uppercase cursor-pointer transition ${
                      viewMode === "card"
                        ? "bg-white text-black"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    Portadas
                  </button>
                </div>
              </div>

              {/* Genre Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap gap-2">
                  {genres.map((g) => {
                    const active = selectedGenre === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setSelectedGenre(g)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                          active
                            ? "bg-[#c2021f] text-white"
                            : "bg-[#1e1e1e] text-white/55 border border-white/10 hover:text-white"
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>

                <span className="font-mono text-xs text-white/40">
                  {filteredBeats.length} beat
                  {filteredBeats.length === 1 ? "" : "s"} en {roomMeta.label}
                </span>
              </div>
            </div>

            {/* Beats Listing */}
            {filteredBeats.length === 0 ? (
              <div className="crivas-card mt-8 p-12 text-center">
                <p className="font-display-upper text-lg font-bold text-white">
                  NO ENCONTRAMOS BEATS CON ESOS FILTROS
                </p>
                <p className="mt-2 text-sm text-white/50">
                  Probá limpiando la búsqueda o cambiando el filtro de BPM.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedGenre("Todos");
                    setBpmFilter("all");
                  }}
                  className="btn-outline-pill mt-5 px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  Restablecer filtros
                </button>
              </div>
            ) : viewMode === "row" ? (
              <div className="mt-6 space-y-2.5">
                {filteredBeats.map((beat, idx) => (
                  <BeatCard
                    key={beat.id}
                    beat={beat}
                    index={idx}
                    variant="row"
                  />
                ))}
              </div>
            ) : (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredBeats.map((beat, idx) => (
                  <BeatCard
                    key={beat.id}
                    beat={beat}
                    index={idx}
                    variant="card"
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* License Tiers Reference Grid */}
        <section className="mt-24">
          <div className="text-center mb-12">
            <span className="section-dash" />
            <h2 className="font-display-upper mt-4 text-3xl font-bold sm:text-4xl">
              <span className="text-white">COMPARATIVA </span>
              <span className="text-white/48">DE LICENCIAS.</span>
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {catalog.licenses.map((tier) => (
              <div
                key={tier.id}
                className={`crivas-card flex flex-col justify-between p-6 ${
                  tier.badge === "Más elegida"
                    ? "ring-1 ring-[#c2021f]"
                    : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 min-h-[24px]">
                    <span className="mono-label text-white/50">
                      {tier.shortName}
                    </span>
                    {tier.badge && (
                      <span className="rounded-full bg-[#c2021f] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display-upper mt-3 text-xl font-bold text-white">
                    {tier.name}
                  </h3>

                  <p className="mt-3 text-3xl font-black text-white">
                    ${tier.defaultPrice}
                    <span className="ml-1.5 text-xs font-normal text-white/50">
                      {catalog.settings.currencyLabel}
                    </span>
                  </p>

                  <p className="mt-2 text-xs font-medium text-white/75">
                    {tier.filesIncluded}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-xs text-white/55">
                    {tier.features.map((f, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#c2021f] font-bold">✓</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}