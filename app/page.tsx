"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMarketplace } from "@/components/MarketplaceProvider";
import { BeatCard } from "@/components/BeatCard";
import { ReleaseTapeCard } from "@/components/ReleaseTapeCard";
import { FaqAccordion } from "@/components/FaqAccordion";
import { SectorSwitcher } from "@/components/SectorSwitcher";
import {
  BEAT_SECTIONS_META,
  getBeatLicensePrice,
  getBeatSection,
} from "@/lib/types";

const DECK_SPECTRUM_BARS = [
  { h: 36, dur: "1.9s", delay: "0.05s" },
  { h: 52, dur: "1.6s", delay: "0.22s" },
  { h: 42, dur: "2.0s", delay: "0.12s" },
  { h: 64, dur: "1.55s", delay: "0.32s" },
  { h: 46, dur: "1.85s", delay: "0.18s" },
  { h: 72, dur: "1.48s", delay: "0.08s" },
  { h: 34, dur: "2.05s", delay: "0.38s" },
  { h: 68, dur: "1.45s", delay: "0.26s" },
  { h: 48, dur: "1.9s", delay: "0.14s" },
  { h: 60, dur: "1.65s", delay: "0.3s" },
  { h: 40, dur: "1.8s", delay: "0.04s" },
  { h: 70, dur: "1.52s", delay: "0.24s" },
  { h: 44, dur: "1.92s", delay: "0.36s" },
  { h: 58, dur: "1.7s", delay: "0.16s" },
  { h: 66, dur: "1.5s", delay: "0.28s" },
  { h: 38, dur: "1.95s", delay: "0.1s" },
  { h: 62, dur: "1.58s", delay: "0.22s" },
  { h: 46, dur: "1.82s", delay: "0.12s" },
];

const STUDIO_SERVICES = [
  {
    code: "01 · INGENIERÍA",
    title: "MEZCLA & MASTERING",
    price: "$40 - $80 USD",
    description:
      "Claridad vocal, pegada real, balance espacial y volumen competitivo para que tu lanzamiento suene sólido en Spotify, Apple Music y YouTube — tanto en producciones urbanas como en bandas y proyectos de Rock Indie.",
    highlights: [
      "Edición y afinación vocal detallada",
      "Cadena híbrida y espacialidad",
      "Master final listo para distribuidoras",
    ],
    image: "/studio/mix-console.jpg",
    serviceParam: "Mezcla & Mastering",
  },
  {
    code: "02 · COMPOSICIÓN 1/1",
    title: "INSTRUMENTAL PERSONALIZADO",
    price: "Desde $80 USD",
    description:
      "Producción 100% desde cero guiada por tus referencias: desde guitarras, bajos orgánicos y baterías de Indie Rock hasta beats oscuros de Trap, Drill o R&B. Exclusividad total para tu proyecto.",
    highlights: [
      "Exclusivo 1 de 1 (solo tuyo)",
      "Urbano o Rock & Indie a medida",
      "Stems WAV separados + Master",
    ],
    image: "/studio/custom-beat.jpg",
    serviceParam: "Beat Personalizado",
  },
  {
    code: "03 · DIRECCIÓN INTEGRAL",
    title: "PRODUCCIÓN COMPLETA",
    price: "Pack Full Single",
    description:
      "Trabajo tu canción de punta a punta: composición del instrumental exclusivo, producción y dirección de voces, arreglos finales, mezcla multipista y mastering definitivo.",
    highlights: [
      "Dirección artística completa",
      "Integración vocal desde la sesión nativa",
      "Entrega master + instrumental + performance",
    ],
    image: "/studio/full-production.jpg",
    serviceParam: "Producción Completa",
  },
];

export default function HomePage() {
  const {
    catalog,
    activeSection,
    setActiveSection,
    sectionBeats,
    urbanoCount,
    rockIndieCount,
    currentBeat,
    isPlaying,
    playBeat,
    addToCart,
    openLicenseModal,
  } = useMarketplace();

  const [storeQuery, setStoreQuery] = useState("");
  const [storeGenre, setStoreGenre] = useState("TODOS");

  // Reset genre filter whenever user switches between Urbano and Rock & Indie
  useEffect(() => {
    setStoreGenre("TODOS");
    setStoreQuery("");
  }, [activeSection]);

  const activeMeta = BEAT_SECTIONS_META[activeSection];

  // Spotlight beat strictly belongs to the active sector
  const spotlightBeat = useMemo(() => {
    if (currentBeat && getBeatSection(currentBeat) === activeSection) {
      return currentBeat;
    }
    return sectionBeats[0] || null;
  }, [activeSection, currentBeat, sectionBeats]);

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const b of sectionBeats) {
      if (b.genre) set.add(b.genre.toUpperCase());
    }
    return ["TODOS", ...Array.from(set)];
  }, [sectionBeats]);

  const homeBeats = useMemo(() => {
    const q = storeQuery.trim().toLowerCase();
    const filtered = sectionBeats.filter((b) => {
      if (storeGenre !== "TODOS" && b.genre.toUpperCase() !== storeGenre) {
        return false;
      }
      if (q) {
        const hay = [b.title, b.genre, b.key, String(b.bpm), ...(b.tags || [])]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return q || storeGenre !== "TODOS" ? filtered : filtered.slice(0, 7);
  }, [sectionBeats, storeGenre, storeQuery]);

  const featuredCredits = useMemo(
    () => catalog.portfolio.slice(0, 6),
    [catalog.portfolio]
  );

  const heroDeckBeat =
    (currentBeat && getBeatSection(currentBeat) === activeSection
      ? currentBeat
      : sectionBeats[0]) || catalog.beats[0];

  return (
    <main className="bg-[#06090f] text-white">
      {/* =========================================================
          1. HERO — Original KAMEEH Asymmetric Studio Console Layout
      ========================================================= */}
      <section
        id="hero"
        className="kameeh-hero-atmosphere pt-28 pb-16 sm:pt-36 sm:pb-24 border-b border-slate-800/60"
      >
        <div className="mx-auto grid max-w-[1160px] items-center gap-10 px-5 md:px-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: KAMEEH Brand Voice & Direct Sector Entry */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <div className="inline-flex max-w-full items-center gap-3 rounded-full border border-slate-700/80 bg-[#0c1424]/90 p-1.5 pr-4 backdrop-blur-md">
              <img
                src="/covers/kmh-avatar-chain.png"
                alt="Kameeh"
                className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full object-cover border border-[#38bdf8]/40"
              />
              <span className="truncate text-xs sm:text-sm text-slate-300">
                <strong className="font-semibold text-white">Kameeh</strong> ·
                Productor Musical &amp; Mix Engineer ·{" "}
                <span className="text-[#7dd3fc] font-mono text-xs">
                  +600K streams
                </span>
              </span>
            </div>

            <h1 className="font-display-upper mt-7 text-[2.35rem] font-bold tracking-tight sm:text-5xl lg:text-[3.85rem]">
              <span className="block text-white">DOS MUNDOS SONOROS.</span>
              <span className="block bg-gradient-to-r from-[#60a5fa] via-[#38bdf8] to-[#93c5fd] bg-clip-text text-transparent">
                UNA MISMA FIRMA DE ESTUDIO.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm sm:text-base leading-relaxed text-slate-300/85">
              Beat Marketplace dividido en salas independientes —{" "}
              <strong className="text-white">Urbano &amp; Trap</strong> por un
              lado y <strong className="text-white">Rock &amp; Indie</strong>{" "}
              por otro — para que explores y escuches de corrido sin que se
              crucen estilos. Licencias al instante, Mezcla y Mastering.
            </p>

            {/* Direct Dual-World Jump Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#marketplace"
                id="hero-urbano-cta"
                onClick={() => setActiveSection("urbano")}
                className="btn-cobalt px-6 py-3.5 text-xs sm:text-sm"
              >
                Escuchar Urbano &amp; Trap ({urbanoCount})
              </a>
              <a
                href="#marketplace"
                id="hero-rock-indie-cta"
                onClick={() => setActiveSection("rock-indie")}
                className="btn-outline-pill border-[#38bdf8]/45 bg-[#0c1a2e]/80 px-6 py-3.5 text-xs sm:text-sm text-[#e0f2fe] hover:bg-[#0284c7]/25"
              >
                Sector Rock &amp; Indie{" "}
                {rockIndieCount > 0 ? `(${rockIndieCount})` : "→"}
              </a>
              <Link
                href="/contacto"
                className="px-3 py-3 text-xs sm:text-sm font-medium text-slate-400 hover:text-white underline decoration-[#38bdf8]/60 underline-offset-4"
              >
                Trabajemos tu tema →
              </Link>
            </div>

            {/* Studio Key Metrics Strip */}
            <div className="mt-10 grid w-full max-w-lg grid-cols-3 gap-4 border-t border-slate-800/80 pt-6">
              <div>
                <span className="font-display-upper text-xl sm:text-2xl font-bold text-white">
                  2 Salas
                </span>
                <span className="mt-0.5 block text-xs text-slate-400">
                  Colas de audio aisladas
                </span>
              </div>
              <div>
                <span className="font-display-upper text-xl sm:text-2xl font-bold text-white">
                  +600K
                </span>
                <span className="mt-0.5 block text-xs text-slate-400">
                  Streams en plataformas
                </span>
              </div>
              <div>
                <span className="font-display-upper text-xl sm:text-2xl font-bold text-[#7dd3fc]">
                  2+1 Gratis
                </span>
                <span className="mt-0.5 block text-xs text-slate-400">
                  Automático en carrito
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: KAMEEH Dual-Channel Live Monitoring Deck */}
          <div className="lg:col-span-5">
            <div className="kmh-card relative overflow-hidden p-5 sm:p-6 border border-slate-700/70">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800/90">
                <span className="section-tag">MONITOR DE ESTUDIO</span>
                <div className="inline-flex rounded-full bg-[#080d17] p-1 border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveSection("urbano")}
                    className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase transition cursor-pointer ${
                      activeSection === "urbano"
                        ? "bg-[#2563eb] text-white font-semibold"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Urbano
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection("rock-indie")}
                    className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase transition cursor-pointer ${
                      activeSection === "rock-indie"
                        ? "bg-[#0284c7] text-white font-semibold"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Rock Indie
                  </button>
                </div>
              </div>

              {activeSection === "rock-indie" && rockIndieCount === 0 ? (
                <div className="py-7 text-left space-y-4">
                  <span className="inline-block rounded-full bg-[#0284c7]/20 border border-[#38bdf8]/35 px-3 py-1 font-mono text-[11px] text-[#7dd3fc]">
                    SALA ROCK &amp; INDIE · CERO TRAP
                  </span>
                  <h2 className="font-display-upper text-2xl font-bold text-white">
                    Guitarras reales, bajos orgánicos y baterías vivas.
                  </h2>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-400">
                    Este sector está separado del catálogo urbano para que
                    escuches únicamente Indie Rock, Alt Rock y Post-Punk.
                    Próximos instrumentales en subida — o encargá el tuyo 1 a 1.
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <Link
                      href="/contacto?servicio=Beat%20Personalizado%20(Rock%20%2F%20Indie)"
                      className="btn-cobalt px-5 py-2.5 text-xs"
                    >
                      Encargar Rock &amp; Indie a medida →
                    </Link>
                    <button
                      type="button"
                      onClick={() => setActiveSection("urbano")}
                      className="btn-outline-pill px-4 py-2.5 text-xs cursor-pointer"
                    >
                      Oír sala Urbano ({urbanoCount})
                    </button>
                  </div>
                </div>
              ) : (
                heroDeckBeat && (
                  <div className="mt-5 space-y-5">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => playBeat(heroDeckBeat)}
                        aria-label={`Reproducir ${heroDeckBeat.title}`}
                        className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-700 cursor-pointer"
                      >
                        <img
                          src={heroDeckBeat.coverUrl}
                          alt={heroDeckBeat.title}
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white group-hover:bg-[#2563eb]/80 transition">
                          {currentBeat?.id === heroDeckBeat.id && isPlaying
                            ? "❚❚"
                            : "▶"}
                        </span>
                      </button>
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-[#7dd3fc]">
                          {isPlaying && currentBeat?.id === heroDeckBeat.id
                            ? "● SONANDO EN SALA"
                            : `${activeMeta.code} · DESTACADO`}
                        </span>
                        <h2 className="font-display-upper truncate text-2xl font-bold text-white mt-0.5">
                          {heroDeckBeat.title}
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {heroDeckBeat.genre} · {heroDeckBeat.bpm} BPM ·{" "}
                          {heroDeckBeat.key}
                        </p>
                      </div>
                    </div>

                    {/* Interactive Cobalt/Cyan Spectrum Trigger */}
                    <button
                      type="button"
                      id="hero-waveform-trigger"
                      onClick={() => playBeat(heroDeckBeat)}
                      aria-label={
                        isPlaying
                          ? "Pausar preview"
                          : `Escuchar ${heroDeckBeat.title}`
                      }
                      className="flex h-20 w-full cursor-pointer items-center justify-between gap-1.5 rounded-xl bg-[#070c16] border border-slate-800/90 px-4 py-3"
                    >
                      {DECK_SPECTRUM_BARS.map((bar, idx) => (
                        <span
                          key={idx}
                          style={
                            {
                              height: `${bar.h}px`,
                              "--wave-dur": isPlaying ? "0.8s" : bar.dur,
                              "--wave-delay": bar.delay,
                            } as React.CSSProperties
                          }
                          className={`hero-wave-bar flex-1 max-w-[10px] rounded-full ${
                            isPlaying && currentBeat?.id === heroDeckBeat.id
                              ? "is-live"
                              : ""
                          }`}
                        />
                      ))}
                    </button>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="font-mono text-[11px] text-slate-400">
                        {isPlaying && currentBeat
                          ? `Reproduciendo ${currentBeat.title}`
                          : "Tocá el espectro para escuchar"}
                      </span>
                      <button
                        type="button"
                        onClick={() => openLicenseModal(heroDeckBeat)}
                        className="btn-outline-pill px-4 py-2 text-xs font-semibold cursor-pointer"
                      >
                        Ver licencias →
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. DUAL-SECTOR BEAT MARKETPLACE (#marketplace)
      ========================================================= */}
      <section id="marketplace" className="py-20 sm:py-28">
        <div className="mx-auto max-w-[1160px] px-5 md:px-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="section-tag">BEAT MARKETPLACE</span>
              <h2 className="font-display-upper mt-3 text-3xl font-bold sm:text-5xl">
                <span className="text-white">ELEGÍ TU SECTOR. </span>
                <span className="text-slate-400">SIN MEZCLAR ESTILOS.</span>
              </h2>
            </div>
            <p className="max-w-md text-sm text-slate-400">
              Seleccioná <strong className="text-white">Urbano &amp; Trap</strong>{" "}
              o <strong className="text-white">Rock &amp; Indie</strong>. Las
              licencias son instantáneas y podés combinar 3 beats con la{" "}
              <strong className="text-[#7dd3fc]">Promo 2+1 Gratis</strong>.
            </p>
          </div>

          {/* Dual-Sector Selector */}
          <SectorSwitcher />

          {/* Studio Console Wrapper */}
          <div className="mt-7 rounded-[22px] bg-[#0a101c] border border-slate-800/90 p-4 sm:p-6 md:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.75)]">
            {sectionBeats.length === 0 ? (
              /* Dedicated Isolated Empty State for Rock & Indie (until uploaded in /admin) */
              <div className="kmh-card p-8 sm:p-12 text-center max-w-2xl mx-auto my-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#0284c7]/20 border border-[#38bdf8]/40 px-3.5 py-1 font-mono text-xs text-[#7dd3fc]">
                  ● {activeMeta.code} · {activeMeta.label.toUpperCase()}
                </span>
                <h3 className="font-display-upper mt-4 text-2xl sm:text-3xl font-bold text-white">
                  SALA EXCLUSIVA DE {activeMeta.label.toUpperCase()}
                </h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-400">
                  Esta sala está 100% aislada del catálogo de Trap para que
                  escuches únicamente instrumentales con guitarras, bajos
                  orgánicos y baterías de Rock &amp; Indie. Estoy terminando de
                  masterizar la nueva tanda para subir acá.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/contacto?servicio=Beat%20Personalizado%20(Rock%20%2F%20Indie)"
                    className="btn-cobalt px-6 py-3 text-xs sm:text-sm"
                  >
                    Encargar instrumental Rock &amp; Indie a medida →
                  </Link>
                  <Link
                    href="/admin"
                    className="btn-outline-pill px-5 py-3 text-xs sm:text-sm"
                  >
                    Subir beats en Admin
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* Active Spotlight Deck inside Console */}
                {spotlightBeat && (
                  <div className="kmh-card mb-6 p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-4 sm:gap-5">
                      <button
                        type="button"
                        onClick={() => playBeat(spotlightBeat)}
                        aria-label={`Reproducir ${spotlightBeat.title}`}
                        className="group relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-[12px] border border-slate-700 cursor-pointer"
                      >
                        <img
                          src={spotlightBeat.coverUrl}
                          alt={spotlightBeat.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-lg text-white group-hover:bg-[#2563eb]/85 transition">
                          {currentBeat?.id === spotlightBeat.id && isPlaying
                            ? "❚❚"
                            : "▶"}
                        </span>
                      </button>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#2563eb] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                            {activeMeta.shortLabel} ·{" "}
                            {currentBeat?.id === spotlightBeat.id
                              ? "Sonando"
                              : "Destacado"}
                          </span>
                          {catalog.promo?.enabled && (
                            <span className="rounded-full bg-slate-800/90 border border-slate-700 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#7dd3fc]">
                              Promo {catalog.promo.buyCount}+
                              {catalog.promo.freeCount} Gratis
                            </span>
                          )}
                        </div>
                        <h3 className="font-display-upper mt-2 text-2xl sm:text-3xl font-bold text-white">
                          {spotlightBeat.title}
                        </h3>
                        <p className="mt-0.5 text-xs sm:text-sm text-slate-400">
                          {spotlightBeat.genre} · {spotlightBeat.bpm} BPM ·{" "}
                          {spotlightBeat.key}
                        </p>
                      </div>
                    </div>

                    {/* Quick Inline License Adders */}
                    <div className="flex flex-col sm:items-end gap-2.5">
                      <span className="mono-label text-[10px] text-slate-400">
                        LICENCIA RÁPIDA ({spotlightBeat.title.toUpperCase()})
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {catalog.licenses.map((tier) => {
                          const price = getBeatLicensePrice(spotlightBeat, tier);
                          return (
                            <button
                              key={tier.id}
                              type="button"
                              onClick={() =>
                                addToCart(spotlightBeat.id, tier.id)
                              }
                              className="rounded-full bg-[#151f32] hover:bg-[#2563eb] border border-slate-700/80 hover:border-[#38bdf8] px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer"
                            >
                              + {tier.shortName} · ${price}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => openLicenseModal(spotlightBeat)}
                          className="text-xs text-[#7dd3fc] hover:text-white underline underline-offset-4 px-2 py-2 cursor-pointer"
                        >
                          Comparar términos
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Search + Sector Genre Filter Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
                  <div className="flex flex-wrap gap-1.5">
                    {genres.map((g) => {
                      const active = storeGenre === g;
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setStoreGenre(g)}
                          className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                            active
                              ? "bg-[#2563eb] text-white shadow-[0_0_16px_rgba(37,99,235,0.45)]"
                              : "bg-[#0f1728] text-slate-400 border border-slate-800 hover:text-white"
                          }`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative w-full md:w-72">
                    <input
                      type="search"
                      value={storeQuery}
                      onChange={(e) => setStoreQuery(e.target.value)}
                      placeholder={`Buscar en ${activeMeta.label}...`}
                      className="w-full rounded-full bg-[#0f1728] border border-slate-800 pl-9 pr-4 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                    />
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="pointer-events-none absolute left-3.5 top-2.5 h-3.5 w-3.5 text-slate-500"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" />
                    </svg>
                  </div>
                </div>

                {/* Tracklist */}
                <div className="space-y-2.5">
                  {homeBeats.map((beat, idx) => (
                    <BeatCard
                      key={beat.id}
                      beat={beat}
                      index={idx}
                      variant="row"
                    />
                  ))}
                </div>

                {/* Full Store Link */}
                <div className="mt-7 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800/80 pt-6">
                  <p className="text-xs text-slate-400">
                    Pagos en ARS por{" "}
                    <strong className="text-slate-200">Mercado Pago</strong> o
                    en USD por{" "}
                    <strong className="text-slate-200">PayPal</strong> · Entrega
                    sin marcas de voz.
                  </p>
                  <Link
                    href={`/beats?sector=${activeSection}`}
                    className="btn-cobalt px-6 py-3 text-xs sm:text-sm"
                  >
                    Ver todo {activeMeta.label} ({sectionBeats.length}) →
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================
          3. STUDIO SERVICES (#services)
      ========================================================= */}
      <section
        id="services"
        className="py-20 sm:py-28 border-t border-slate-900"
      >
        <div className="mx-auto max-w-[1160px] px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
            <div>
              <span className="section-tag">ESTUDIO &amp; INGENIERÍA</span>
              <h2 className="font-display-upper mt-3 text-3xl font-bold sm:text-5xl">
                <span className="text-white">SERVICIOS PARA </span>
                <span className="text-slate-400">TU PRÓXIMO TEMA.</span>
              </h2>
            </div>
            <Link
              href="/services"
              className="text-sm font-medium text-[#7dd3fc] hover:text-white underline underline-offset-4"
            >
              Ver detalle completo de servicios →
            </Link>
          </div>

          <div className="grid gap-7 lg:grid-cols-3">
            {STUDIO_SERVICES.map((srv) => (
              <article
                key={srv.title}
                className="kmh-card flex flex-col justify-between overflow-hidden p-6 transition hover:border-[#38bdf8]/45"
              >
                <div>
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#070b14] border border-slate-800 mb-6">
                    <img
                      src={srv.image}
                      alt={srv.title}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[#7dd3fc]">
                      {srv.code}
                    </span>
                    <span className="rounded-full bg-slate-900 border border-slate-800 px-3 py-0.5 font-mono text-xs text-slate-200">
                      {srv.price}
                    </span>
                  </div>

                  <h3 className="font-display-upper mt-3 text-2xl font-bold text-white">
                    {srv.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {srv.description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-slate-800/80 pt-4 text-xs text-slate-300">
                    {srv.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <span className="text-[#38bdf8] font-bold">✓</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/contacto?servicio=${encodeURIComponent(
                    srv.serviceParam
                  )}`}
                  className="btn-outline-pill mt-7 w-full py-3 text-xs sm:text-sm font-semibold"
                >
                  Consultar por {srv.title.split(" ")[0]} →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          4. CREDITS SHOWCASE (#work)
      ========================================================= */}
      <section id="work" className="py-20 sm:py-28 border-t border-slate-900">
        <div className="mx-auto max-w-[1160px] px-5 md:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end mb-12">
            <div>
              <span className="section-tag">CRÉDITOS OFICIALES</span>
              <h2 className="font-display-upper mt-3 text-3xl font-bold sm:text-5xl">
                <span className="text-white">TRABAJOS PUBLICADOS. </span>
                <span className="text-slate-400">+600K STREAMS.</span>
              </h2>
            </div>

            <div className="max-w-md">
              <p className="text-sm leading-relaxed text-slate-400">
                Lanzamientos reales en los que trabajé desde la producción del
                instrumental hasta la mezcla y el mastering final.
              </p>
              <Link
                href="/portfolio"
                className="mt-2 inline-block text-sm font-medium text-[#7dd3fc] underline decoration-[#2563eb] underline-offset-4 hover:text-white"
              >
                Explorar los {catalog.portfolio.length} créditos publicados →
              </Link>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCredits.map((item) => (
              <ReleaseTapeCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          5. FAQ (#faq)
      ========================================================= */}
      <section id="faq" className="py-20 sm:py-28 border-t border-slate-900">
        <div className="mx-auto max-w-[1160px] px-5 md:px-8">
          <div className="text-center mb-12">
            <span className="section-tag">DUDAS FRECUENTES</span>
            <h2 className="font-display-upper mt-3 text-3xl font-bold sm:text-5xl">
              <span className="text-white">TODO CLARO </span>
              <span className="text-slate-400">ANTES DE GRABAR.</span>
            </h2>
          </div>

          <FaqAccordion />
        </div>
      </section>

      {/* =========================================================
          6. CLOSING CTA
      ========================================================= */}
      <section className="kameeh-closing-atmosphere py-24 sm:py-32 border-t border-slate-800/70">
        <div className="mx-auto flex max-w-[880px] flex-col items-center px-5 text-center md:px-8">
          <span className="section-tag">ESTUDIO ABIERTO</span>
          <h2 className="font-display-upper mt-5 text-2xl font-bold leading-tight sm:text-4xl lg:text-[2.75rem]">
            <span className="text-white">
              ¿TENÉS UNA MAQUETA DE ROCK INDIE O UN TEMA URBANO{" "}
            </span>
            <span className="text-slate-400">
              PARA LLEVAR AL ESTÁNDAR DE LANZAMIENTO?
            </span>
          </h2>

          <div className="mt-9 flex flex-wrap justify-center gap-3.5">
            <Link
              href="/contacto"
              className="btn-cobalt px-9 py-3.5 text-sm sm:text-base"
            >
              Hablemos de tu proyecto
            </Link>
            <Link
              href="/beats"
              className="btn-outline-pill px-8 py-3.5 text-sm sm:text-base"
            >
              Abrir Beat Store
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}