"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMarketplace } from "@/components/MarketplaceProvider";
import { BeatCard } from "@/components/BeatCard";
import { SectorSwitcher } from "@/components/SectorSwitcher";
import { BEAT_SECTIONS_META, getBeatLicensePrice } from "@/lib/types";

type BpmFilter = "all" | "slow" | "mid" | "fast";
type SortMode = "featured" | "newest" | "bpm-asc" | "bpm-desc" | "price-asc";

function SectorQuerySync() {
  const searchParams = useSearchParams();
  const { setActiveSection } = useMarketplace();

  useEffect(() => {
    const param = searchParams.get("sector");
    if (param === "rock-indie" || param === "urbano") {
      setActiveSection(param);
    }
  }, [searchParams, setActiveSection]);

  return null;
}

export default function BeatsMarketplacePage() {
  const {
    catalog,
    activeSection,
    sectionBeats,
    openCart,
    resolvedCart,
  } = useMarketplace();

  const [query, setQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("Todos");
  const [bpmFilter, setBpmFilter] = useState<BpmFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [viewMode, setViewMode] = useState<"row" | "card">("row");

  useEffect(() => {
    setSelectedGenre("Todos");
    setQuery("");
    setBpmFilter("all");
  }, [activeSection]);

  const activeMeta = BEAT_SECTIONS_META[activeSection];

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const b of sectionBeats) {
      if (b.genre) set.add(b.genre);
    }
    return ["Todos", ...Array.from(set)];
  }, [sectionBeats]);

  const filteredBeats = useMemo(() => {
    const q = query.trim().toLowerCase();
    const baseLicense = catalog.licenses[0];

    const list = sectionBeats.filter((beat) => {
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
    sectionBeats,
    selectedGenre,
    sortMode,
  ]);

  return (
    <main className="kameeh-hero-atmosphere min-h-screen bg-[#06090f] pb-24 pt-28 sm:pt-36">
      <Suspense fallback={null}>
        <SectorQuerySync />
      </Suspense>

      <div className="mx-auto max-w-[1160px] px-5 md:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="section-tag">KAMEEH BEAT STORE</span>
          <h1 className="font-display-upper mt-3 text-4xl font-bold sm:text-6xl">
            <span className="text-white">DOS SALAS. </span>
            <span className="text-slate-400">CERO CRUCE DE ESTILOS.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-400">
            Elegí entre <strong className="text-white">Urbano &amp; Trap</strong>{" "}
            y <strong className="text-white">Rock &amp; Indie</strong>. El
            reproductor queda bloqueado dentro de la sala que elijas para que
            escuches todo el catálogo de ese estilo sin interrupciones.
          </p>

          {catalog.promo?.enabled && (
            <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-slate-700/80 bg-[#0c1424]/90 px-5 py-2 text-xs text-slate-200 backdrop-blur-md">
              <span className="rounded-full bg-[#2563eb] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                {catalog.promo.title}
              </span>
              <span>{catalog.promo.subtitle}</span>
              {resolvedCart.length > 0 && (
                <button
                  type="button"
                  onClick={openCart}
                  className="font-semibold text-[#7dd3fc] underline decoration-[#38bdf8] underline-offset-4 cursor-pointer"
                >
                  Ver carrito ({resolvedCart.length}) →
                </button>
              )}
            </div>
          )}
        </div>

        {/* Dual-Sector Switcher */}
        <div className="mt-10">
          <SectorSwitcher />
        </div>

        {sectionBeats.length === 0 ? (
          /* Dedicated Rock & Indie Isolated Empty State */
          <div className="kmh-card mt-8 p-10 sm:p-14 text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#0284c7]/20 border border-[#38bdf8]/40 px-3.5 py-1 font-mono text-xs text-[#7dd3fc]">
              ● {activeMeta.code} · {activeMeta.label.toUpperCase()}
            </span>
            <h2 className="font-display-upper mt-4 text-2xl sm:text-3xl font-bold text-white">
              SALA {activeMeta.label.toUpperCase()} LISTA PARA TUS TRACKS
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-400">
              Separé por completo mis producciones de Rock &amp; Indie de los
              beats de Trap para que puedas escuchar guitarras, bajos reales y
              baterías orgánicas sin saltos bruscos. Muy pronto nuevos
              instrumentales acá — o pedime uno compuesto a medida para tu
              proyecto.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/contacto?servicio=Beat%20Personalizado%20(Rock%20%2F%20Indie)"
                className="btn-cobalt px-6 py-3 text-xs sm:text-sm"
              >
                Encargar Rock &amp; Indie personalizado →
              </Link>
              <Link
                href="/admin"
                className="btn-outline-pill px-5 py-3 text-xs sm:text-sm"
              >
                Cargar beats desde Admin
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Filter & Search Console */}
            <div className="kmh-card mt-8 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
                  <input
                    type="search"
                    id="beats-search-input"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Buscar en ${activeMeta.label} por nombre, BPM, escala o tag...`}
                    className="w-full rounded-[10px] bg-[#151f32] border border-slate-700/80 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                  />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-500"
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
                  className="rounded-[10px] bg-[#151f32] border border-slate-700/80 px-4 py-3 text-sm text-white focus:border-[#38bdf8] focus:outline-none"
                >
                  <option value="all">Todos los BPM</option>
                  <option value="slow">Tempo Bajo (&lt; 118 BPM)</option>
                  <option value="mid">Tempo Medio (118 – 138 BPM)</option>
                  <option value="fast">Rápido / Double Time (139+ BPM)</option>
                </select>

                <select
                  id="beats-sort-select"
                  aria-label="Ordenar catálogo"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="rounded-[10px] bg-[#151f32] border border-slate-700/80 px-4 py-3 text-sm text-white focus:border-[#38bdf8] focus:outline-none"
                >
                  <option value="featured">Orden: Destacados</option>
                  <option value="newest">Orden: Más recientes</option>
                  <option value="bpm-asc">BPM: Menor a Mayor</option>
                  <option value="bpm-desc">BPM: Mayor a Menor</option>
                  <option value="price-asc">Precio: Menor a Mayor</option>
                </select>

                <div className="flex rounded-[10px] bg-[#151f32] p-1 border border-slate-700/80 self-start lg:self-auto">
                  <button
                    type="button"
                    id="view-mode-row-btn"
                    onClick={() => setViewMode("row")}
                    className={`rounded-[7px] px-3.5 py-2 text-xs font-bold uppercase cursor-pointer transition ${
                      viewMode === "row"
                        ? "bg-[#2563eb] text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Lista
                  </button>
                  <button
                    type="button"
                    id="view-mode-card-btn"
                    onClick={() => setViewMode("card")}
                    className={`rounded-[7px] px-3.5 py-2 text-xs font-bold uppercase cursor-pointer transition ${
                      viewMode === "card"
                        ? "bg-[#2563eb] text-white"
                        : "text-slate-400 hover:text-white"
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
                            ? "bg-[#2563eb] text-white"
                            : "bg-[#151f32] text-slate-400 border border-slate-700/80 hover:text-white"
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>

                <span className="font-mono text-xs text-slate-400">
                  {filteredBeats.length} beat
                  {filteredBeats.length === 1 ? "" : "s"} en {activeMeta.label}
                </span>
              </div>
            </div>

            {/* Beats Listing */}
            {filteredBeats.length === 0 ? (
              <div className="kmh-card mt-8 p-12 text-center">
                <p className="font-display-upper text-lg font-bold text-white">
                  NO HAY RESULTADOS EN {activeMeta.label.toUpperCase()} CON ESOS
                  FILTROS
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Probá limpiando la búsqueda o restableciendo el filtro de BPM.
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
            <span className="section-tag">CONTRATOS CLAROS</span>
            <h2 className="font-display-upper mt-3 text-3xl font-bold sm:text-4xl">
              <span className="text-white">COMPARATIVA </span>
              <span className="text-slate-400">DE LICENCIAS.</span>
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {catalog.licenses.map((tier) => (
              <div
                key={tier.id}
                className={`kmh-card flex flex-col justify-between p-6 ${
                  tier.badge === "Más elegida"
                    ? "ring-1 ring-[#38bdf8]"
                    : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 min-h-[24px]">
                    <span className="mono-label text-slate-400">
                      {tier.shortName}
                    </span>
                    {tier.badge && (
                      <span className="rounded-full bg-[#2563eb] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display-upper mt-3 text-xl font-bold text-white">
                    {tier.name}
                  </h3>

                  <p className="mt-3 text-3xl font-bold text-white">
                    ${tier.defaultPrice}
                    <span className="ml-1.5 text-xs font-normal text-slate-400">
                      {catalog.settings.currencyLabel}
                    </span>
                  </p>

                  <p className="mt-2 text-xs font-medium text-slate-200">
                    {tier.filesIncluded}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-slate-800 pt-5 text-xs text-slate-400">
                    {tier.features.map((f, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#38bdf8] font-bold">✓</span>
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