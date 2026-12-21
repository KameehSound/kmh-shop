"use client";

import React, { useMemo, useState } from "react";
import { useMarketplace } from "@/components/MarketplaceProvider";
import { BeatCard } from "@/components/BeatCard";
import { getBeatLicensePrice } from "@/lib/types";

type BpmFilter = "all" | "slow" | "mid" | "fast";
type SortMode = "featured" | "newest" | "bpm-asc" | "bpm-desc" | "price-asc";

export default function BeatsMarketplacePage() {
  const { catalog, openCart, resolvedCart } = useMarketplace();

  const [query, setQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("Todos");
  const [bpmFilter, setBpmFilter] = useState<BpmFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [viewMode, setViewMode] = useState<"row" | "card">("row");

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const b of catalog.beats) {
      if (b.genre) set.add(b.genre);
    }
    return ["Todos", ...Array.from(set)];
  }, [catalog.beats]);

  const filteredBeats = useMemo(() => {
    const q = query.trim().toLowerCase();
    const baseLicense = catalog.licenses[0];

    const list = catalog.beats.filter((beat) => {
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
    catalog.beats,
    catalog.licenses,
    query,
    selectedGenre,
    sortMode,
  ]);

  return (
    <main className="mx-auto max-w-7xl px-6 pb-24 pt-32 md:px-8 md:pt-36">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[rgba(244,239,230,0.08)]">
        <div>
          <span className="mono-label text-[#d4a853]">
            KAMEEH OFFICIAL BEAT STORE
          </span>
          <h1 className="display-heading mt-2 text-3xl font-bold text-[#f4efe6] sm:text-5xl">
            Marketplace de Beats
          </h1>
          <p className="mt-3 max-w-xl text-sm sm:text-base text-[#a8a196]">
            Escuchá previews en alta definición, compará licencias MP3, WAV,
            Trackouts o Exclusivas y armá tu pack con descuento automático.
          </p>
        </div>

        {catalog.promo?.enabled && (
          <div className="studio-panel rounded-2xl px-5 py-4 max-w-sm">
            <span className="mono-label text-[#d4a853]">
              ★ {catalog.promo.title}
            </span>
            <p className="mt-1 text-xs text-[#f4efe6]/90 leading-relaxed">
              {catalog.promo.subtitle}
            </p>
            {resolvedCart.length > 0 && (
              <button
                type="button"
                onClick={openCart}
                className="mt-2 text-xs font-semibold text-[#d4a853] underline underline-offset-4 cursor-pointer"
              >
                Tenés {resolvedCart.length} beat(s) en tu carrito →
              </button>
            )}
          </div>
        )}
      </div>

      {/* Filter & Search Console */}
      <div className="studio-panel mt-8 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <input
              type="search"
              id="beats-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, género, BPM, escala o tag (ej. Trap, 140, Rhodes, F# Minor)..."
              className="w-full rounded-xl bg-[#0d0d11] border border-[rgba(244,239,230,0.1)] pl-10 pr-4 py-3 text-sm text-[#f4efe6] placeholder:text-[#706a60] focus:border-[#d4a853] focus:outline-none"
            />
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#706a60]"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </div>

          {/* BPM Select */}
          <select
            id="beats-bpm-select"
            aria-label="Filtrar por tempo BPM"
            value={bpmFilter}
            onChange={(e) => setBpmFilter(e.target.value as BpmFilter)}
            className="rounded-xl bg-[#0d0d11] border border-[rgba(244,239,230,0.1)] px-4 py-3 text-sm text-[#f4efe6] focus:border-[#d4a853] focus:outline-none"
          >
            <option value="all">Todos los BPM</option>
            <option value="slow">Lento / Smooth (&lt; 118 BPM)</option>
            <option value="mid">Mid Tempo (118 – 138 BPM)</option>
            <option value="fast">Rápido / Double Time (139+ BPM)</option>
          </select>

          {/* Sort Select */}
          <select
            id="beats-sort-select"
            aria-label="Ordenar catálogo"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="rounded-xl bg-[#0d0d11] border border-[rgba(244,239,230,0.1)] px-4 py-3 text-sm text-[#f4efe6] focus:border-[#d4a853] focus:outline-none"
          >
            <option value="featured">Orden: Destacados</option>
            <option value="newest">Orden: Más recientes</option>
            <option value="bpm-asc">BPM: Menor a Mayor</option>
            <option value="bpm-desc">BPM: Mayor a Menor</option>
            <option value="price-asc">Precio: Menor a Mayor</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex rounded-xl bg-[#0d0d11] p-1 border border-[rgba(244,239,230,0.08)] self-start lg:self-auto">
            <button
              type="button"
              id="view-mode-row-btn"
              onClick={() => setViewMode("row")}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer transition ${
                viewMode === "row"
                  ? "bg-[#f4efe6] text-[#09090b]"
                  : "text-[#a8a196] hover:text-[#f4efe6]"
              }`}
            >
              Lista
            </button>
            <button
              type="button"
              id="view-mode-card-btn"
              onClick={() => setViewMode("card")}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer transition ${
                viewMode === "card"
                  ? "bg-[#f4efe6] text-[#09090b]"
                  : "text-[#a8a196] hover:text-[#f4efe6]"
              }`}
            >
              Portadas
            </button>
          </div>
        </div>

        {/* Genre Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-2">
            {genres.map((g) => {
              const active = selectedGenre === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSelectedGenre(g)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                    active
                      ? "bg-[#d4a853] text-[#09090b] font-semibold"
                      : "bg-[#16161c] text-[#a8a196] border border-[rgba(244,239,230,0.08)] hover:text-[#f4efe6]"
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-xs text-[#706a60]">
            {filteredBeats.length} beat{filteredBeats.length === 1 ? "" : "s"}{" "}
            disponible{filteredBeats.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {/* Beats Listing */}
      {filteredBeats.length === 0 ? (
        <div className="studio-panel mt-8 rounded-2xl p-12 text-center">
          <p className="text-lg font-semibold text-[#f4efe6]">
            No encontramos beats con esos filtros
          </p>
          <p className="mt-2 text-sm text-[#a8a196]">
            Probá limpiando la búsqueda o cambiando el género seleccionado.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedGenre("Todos");
              setBpmFilter("all");
            }}
            className="btn-studio mt-5 rounded-full px-5 py-2.5 text-xs font-semibold cursor-pointer"
          >
            Restablecer filtros
          </button>
        </div>
      ) : viewMode === "row" ? (
        <div className="mt-6 space-y-3">
          {filteredBeats.map((beat, idx) => (
            <BeatCard key={beat.id} beat={beat} index={idx} variant="row" />
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredBeats.map((beat, idx) => (
            <BeatCard key={beat.id} beat={beat} index={idx} variant="card" />
          ))}
        </div>
      )}

      {/* Licensing FAQ / Summary Footer inside Store */}
      <section className="mt-20 border-t border-[rgba(244,239,230,0.08)] pt-14">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="studio-panel rounded-2xl p-6">
            <span className="mono-label text-[#d4a853]">01 • SIN TAGS</span>
            <h2 className="mt-2 text-lg font-semibold text-[#f4efe6]">
              Archivos de estudio listos
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#a8a196]">
              Todas las licencias entregan tus archivos limpios en alta calidad
              (MP3 320kbps, WAV 24-bit o Trackouts individuales según el plan
              elegido).
            </p>
          </div>
          <div className="studio-panel rounded-2xl p-6">
            <span className="mono-label text-[#d4a853]">
              02 • PAGOS FLEXIBLES
            </span>
            <h2 className="mt-2 text-lg font-semibold text-[#f4efe6]">
              Mercado Pago & PayPal
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#a8a196]">
              Armás tu carrito, pagás en pesos argentinos por Mercado Pago o en
              USD vía PayPal y enviás el pedido pre-armado con un clic para
              recibir tus archivos.
            </p>
          </div>
          <div className="studio-panel rounded-2xl p-6">
            <span className="mono-label text-[#d4a853]">03 • UPGRADEABLE</span>
            <h2 className="mt-2 text-lg font-semibold text-[#f4efe6]">
              Actualizá tu licencia cuando quieras
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#a8a196]">
              ¿Arrancaste con MP3 o WAV Lease y tu tema explotó? Podés hacer
              upgrade a Trackouts o Derechos Exclusivos abonando solo la
              diferencia.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}