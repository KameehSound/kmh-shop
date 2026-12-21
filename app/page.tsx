"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMarketplace } from "@/components/MarketplaceProvider";
import { BeatCard } from "@/components/BeatCard";
import { ReleaseTapeCard } from "@/components/ReleaseTapeCard";
import { FaqAccordion } from "@/components/FaqAccordion";
import { RoomTabs } from "@/components/RoomTabs";
import {
  BEAT_ROOMS_META,
  getBeatLicensePrice,
  getBeatRoom,
} from "@/lib/types";

// 24 thick rounded crimson stereo spectrum bar heights (px) & organic timings
const HERO_WAVE_BARS = [
  { h: 64, dur: "1.9s", delay: "0.05s" },
  { h: 68, dur: "1.6s", delay: "0.22s" },
  { h: 62, dur: "2.1s", delay: "0.12s" },
  { h: 66, dur: "1.7s", delay: "0.35s" },
  { h: 56, dur: "1.85s", delay: "0.18s" },
  { h: 86, dur: "1.5s", delay: "0.08s" },
  { h: 40, dur: "2.0s", delay: "0.4s" },
  { h: 92, dur: "1.45s", delay: "0.28s" },
  { h: 54, dur: "1.95s", delay: "0.14s" },
  { h: 72, dur: "1.65s", delay: "0.32s" },
  { h: 58, dur: "1.8s", delay: "0.04s" },
  { h: 74, dur: "1.55s", delay: "0.26s" },
  { h: 58, dur: "1.9s", delay: "0.38s" },
  { h: 64, dur: "1.75s", delay: "0.16s" },
  { h: 84, dur: "1.5s", delay: "0.3s" },
  { h: 42, dur: "2.05s", delay: "0.1s" },
  { h: 88, dur: "1.48s", delay: "0.24s" },
  { h: 50, dur: "1.88s", delay: "0.36s" },
  { h: 76, dur: "1.62s", delay: "0.06s" },
  { h: 56, dur: "1.92s", delay: "0.2s" },
  { h: 78, dur: "1.58s", delay: "0.34s" },
  { h: 50, dur: "1.84s", delay: "0.15s" },
  { h: 66, dur: "1.7s", delay: "0.29s" },
  { h: 76, dur: "1.6s", delay: "0.11s" },
];

const STICKY_SERVICES = [
  {
    title: "MEZCLA & MASTERING",
    price: "$40 - $80 USD",
    description:
      "Balance vocal milimétrico, profundidad espacial, pegada y volumen competitivo para que tu tema destaque en Spotify, Apple Music y YouTube sin perder su esencia.",
    highlights: ["Afinación y edición vocal", "Procesamiento analógico virtual", "Master listo para tiendas"],
    image: "/studio/mix-console.jpg",
    serviceParam: "Mezcla & Mastering",
    stickyTop: "top-[88px]",
  },
  {
    title: "BEAT PERSONALIZADO",
    price: "Desde $80 USD",
    description:
      "Composición y diseño sonoro 100% desde cero guiado por tus referencias, tempo e identidad artística. Exclusividad absoluta: nadie más tendrá tu instrumental.",
    highlights: ["Exclusivo 1 de 1", "Revisiones incluidas", "Stems WAV separados + Master"],
    image: "/studio/custom-beat.jpg",
    serviceParam: "Beat Personalizado",
    stickyTop: "top-[112px]",
  },
  {
    title: "PRODUCCIÓN COMPLETA",
    price: "Pack Full Single",
    description:
      "Acompañamiento integral de principio a fin: creación del beat exclusivo, producción y dirección de voces, mezcla multipista y mastering final listo para lanzamiento.",
    highlights: ["Dirección artística completa", "Integración vocal profunda", "Entrega lista para distribuidora"],
    image: "/studio/full-production.jpg",
    serviceParam: "Producción Completa",
    stickyTop: "top-[136px]",
  },
];

export default function HomePage() {
  const {
    catalog,
    activeRoom,
    roomBeats,
    currentBeat,
    isPlaying,
    playBeat,
    addToCart,
    openLicenseModal,
  } = useMarketplace();

  const [storeQuery, setStoreQuery] = useState("");
  const [storeGenre, setStoreGenre] = useState("TODOS");

  useEffect(() => {
    setStoreGenre("TODOS");
    setStoreQuery("");
  }, [activeRoom]);

  const heroBeat =
    (currentBeat && getBeatRoom(currentBeat) === activeRoom
      ? currentBeat
      : roomBeats[0]) || catalog.beats[0];

  const spotlightBeat =
    (currentBeat && getBeatRoom(currentBeat) === activeRoom
      ? currentBeat
      : null) ||
    roomBeats[0] ||
    null;

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const b of roomBeats) {
      if (b.genre) set.add(b.genre.toUpperCase());
    }
    return ["TODOS", ...Array.from(set)];
  }, [roomBeats]);

  const homeBeats = useMemo(() => {
    const q = storeQuery.trim().toLowerCase();
    const filtered = roomBeats.filter((b) => {
      if (
        storeGenre !== "TODOS" &&
        b.genre.toUpperCase() !== storeGenre
      ) {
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
  }, [roomBeats, storeGenre, storeQuery]);

  // 6 releases for "DALE PLAY" 3x2 grid
  const dalePlayReleases = useMemo(
    () => catalog.portfolio.slice(0, 6),
    [catalog.portfolio]
  );

  return (
    <main className="bg-black text-white">
      {/* =========================================================
          1. HERO SECTION — Stage Spotlight + Two-Tone H1 + 24-Bar Crimson Waveform
      ========================================================= */}
      <section
        id="hero"
        className="stage-spotlight-hero pt-28 pb-16 sm:pt-36 sm:pb-24"
      >
        <div className="mx-auto flex max-w-[1120px] flex-col items-center px-5 text-center md:px-8">
          {/* Producer Avatar Credential Pill */}
          <div className="inline-flex max-w-full items-center gap-3 rounded-full border border-white/15 bg-white/[0.05] p-1.5 pr-4 sm:pr-5 backdrop-blur-md">
            <img
              src="/covers/kmh-avatar-chain.png"
              alt="Kameeh"
              className="h-9 w-9 sm:h-11 sm:w-11 shrink-0 rounded-full object-cover border border-white/20"
            />
            <span className="truncate text-xs sm:text-sm text-white/85">
              <strong className="font-semibold text-white">Kameeh</strong>{" "}
              · Productor, Beatmaker &amp; Mix Engineer
            </span>
          </div>

          {/* Two-Tone Uppercase Display Headline */}
          <h1 className="font-display-upper mt-8 text-[2.55rem] font-black tracking-tight sm:text-6xl lg:text-[4.75rem]">
            <span className="block text-white">QUE SUENE COMO VOS.</span>
            <span className="block text-white/48">AL NIVEL QUE BUSCÁS.</span>
          </h1>

          {/* Concise Muted Subcopy */}
          <p className="mt-6 max-w-xl text-sm sm:text-base leading-relaxed text-white/55">
            Beat Marketplace con licencias al instante, Mezcla y Mastering para
            darle a tu música peso comercial real (+600.000 streams en
            plataformas).
          </p>

          {/* Primary Crimson CTA + Outlined Project CTA */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#marketplace"
              id="hero-explore-beats-cta"
              className="btn-crimson rounded-full bg-[#c2021f] px-7 py-3.5 text-sm font-semibold text-white"
            >
              Explorar Beat Store
            </a>
            <Link
              href="/contacto"
              className="btn-outline-pill rounded-full border border-white/20 bg-white/[0.04] px-7 py-3.5 text-sm text-white"
            >
              Cuéntame de tu proyecto
            </Link>
          </div>

          {/* 24-Bar Interactive Crimson Stereo Spectrum Visualizer */}
          <button
            type="button"
            id="hero-waveform-trigger"
            onClick={() => {
              if (heroBeat) playBeat(heroBeat);
            }}
            aria-label={
              isPlaying
                ? "Pausar preview en vivo"
                : `Escuchar beat destacado ${heroBeat?.title || ""}`
            }
            title={
              heroBeat
                ? `Click para ${isPlaying ? "pausar" : "escuchar"} "${
                    heroBeat.title
                  }"`
                : "Escuchar catálogo"
            }
            className="hero-wave-group mt-14 sm:mt-16 flex h-28 w-full max-w-[1040px] cursor-pointer items-center justify-between gap-1.5 sm:gap-3 px-2"
          >
            {HERO_WAVE_BARS.map((bar, idx) => (
              <span
                key={idx}
                style={
                  {
                    height: `${bar.h}px`,
                    "--wave-dur": isPlaying ? "0.85s" : bar.dur,
                    "--wave-delay": bar.delay,
                  } as React.CSSProperties
                }
                className={`hero-wave-bar flex-1 max-w-[16px] rounded-full bg-[#c2021f] ${
                  isPlaying ? "is-live" : ""
                }`}
              />
            ))}
          </button>

          <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-white/35">
            {isPlaying && currentBeat
              ? `● SONANDO AHORA: ${currentBeat.title} (${currentBeat.bpm} BPM)`
              : `▶ TOCÁ LAS BARRAS PARA ESCUCHAR "${
                  heroBeat?.title?.toUpperCase() || "AURA"
                }"`}
          </p>
        </div>
      </section>

      {/* =========================================================
          2. INTEGRATED BEAT MARKETPLACE CONSOLE (#marketplace)
      ========================================================= */}
      <section id="marketplace" className="py-20 sm:py-28">
        <div className="mx-auto max-w-[1120px] px-5 md:px-8">
          {/* Section Header */}
          <div className="text-center">
            <span className="section-dash" />
            <h2 className="font-display-upper mt-4 text-3xl font-bold sm:text-5xl">
              <span className="text-white">BEAT MARKETPLACE. </span>
              <span className="text-white/48">LISTO PARA GRABAR.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-white/50">
              Elegí tu sala (<strong className="text-white">Trap</strong>,{" "}
              <strong className="text-white">R&amp;B</strong> o{" "}
              <strong className="text-white">Indie / Rock</strong>) sin que se
              mezclen estilos, y combiná 3 beats con la{" "}
              <strong className="text-white">Promo 2+1 Gratis</strong>.
            </p>
          </div>

          {/* Studio Console Wrapper */}
          <div className="mt-12 rounded-[20px] bg-[#0d0d0d] border border-white/12 p-4 sm:p-6 md:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.9)]">
            {/* 3 Isolated Rooms Selector */}
            <RoomTabs />

            {roomBeats.length === 0 ? (
              <div className="crivas-card p-8 sm:p-12 text-center">
                <span className="rounded-full bg-[#c2021f] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                  {BEAT_ROOMS_META[activeRoom].label}
                </span>
                <h3 className="font-display-upper mt-4 text-2xl sm:text-3xl font-black text-white">
                  {BEAT_ROOMS_META[activeRoom].emptyTitle}
                </h3>
                <p className="mx-auto mt-3 max-w-lg text-sm text-white/55 leading-relaxed">
                  {BEAT_ROOMS_META[activeRoom].emptyDescription}
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/contacto?servicio=Beat%20Personalizado"
                    className="btn-crimson px-6 py-3 text-xs sm:text-sm"
                  >
                    Encargar instrumental {BEAT_ROOMS_META[activeRoom].label} a medida →
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* Active Spotlight Deck inside Console */}
                {spotlightBeat && (
                  <div className="crivas-card mb-6 p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-4 sm:gap-5">
                      <button
                        type="button"
                        onClick={() => playBeat(spotlightBeat)}
                        aria-label={`Reproducir ${spotlightBeat.title}`}
                        className="group relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-[10px] border border-white/15 cursor-pointer"
                      >
                        <img
                          src={spotlightBeat.coverUrl}
                          alt={spotlightBeat.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-lg text-white group-hover:bg-[#c2021f]/80 transition">
                          {currentBeat?.id === spotlightBeat.id && isPlaying
                            ? "❚❚"
                            : "▶"}
                        </span>
                      </button>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#c2021f] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                            {currentBeat?.id === spotlightBeat.id
                              ? "Seleccionado"
                              : `Destacado · ${BEAT_ROOMS_META[activeRoom].label}`}
                          </span>
                          {catalog.promo?.enabled && (
                            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                              Promo {catalog.promo.buyCount}+
                              {catalog.promo.freeCount} Gratis
                            </span>
                          )}
                        </div>
                        <h3 className="font-display-upper mt-2 text-2xl sm:text-3xl font-black text-white">
                          {spotlightBeat.title}
                        </h3>
                        <p className="mt-0.5 text-xs sm:text-sm text-white/50">
                          {spotlightBeat.genre} · {spotlightBeat.bpm} BPM ·{" "}
                          {spotlightBeat.key}
                        </p>
                      </div>
                    </div>

                    {/* Quick Inline License Adders */}
                    <div className="flex flex-col sm:items-end gap-2.5">
                      <span className="mono-label text-[10px] text-white/40">
                        COMPRA RÁPIDA DE LICENCIA ({spotlightBeat.title.toUpperCase()})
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
                              className="rounded-full bg-[#1e1e1e] hover:bg-white hover:text-black border border-white/12 px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer"
                            >
                              + {tier.shortName} · ${price}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => openLicenseModal(spotlightBeat)}
                          className="text-xs text-white/55 hover:text-white underline underline-offset-4 px-2 py-2 cursor-pointer"
                        >
                          Comparar términos
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Search + Genre Filter Bar */}
                {genres.length > 2 && (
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
                                ? "bg-white text-black"
                                : "bg-[#141414] text-white/55 border border-white/10 hover:text-white"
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
                        placeholder={`Buscar en ${BEAT_ROOMS_META[activeRoom].label}...`}
                        className="w-full rounded-full bg-[#141414] border border-white/12 pl-9 pr-4 py-2 text-xs text-white placeholder:text-white/35 focus:border-white/35 focus:outline-none"
                      />
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="pointer-events-none absolute left-3.5 top-2.5 h-3.5 w-3.5 text-white/40"
                      >
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" />
                      </svg>
                    </div>
                  </div>
                )}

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
              </>
            )}

            {/* Full Store Link */}
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6">
              <p className="text-xs text-white/45">
                Pagos por <strong className="text-white/80">Mercado Pago</strong>,{" "}
                <strong className="text-white/80">PayPal</strong> o{" "}
                <strong className="text-white/80">CLABE (México)</strong> · Entrega
                sin marcas de voz.
              </p>
              <Link
                href={`/beats?sala=${activeRoom}`}
                className="btn-crimson px-6 py-3 text-xs sm:text-sm"
              >
                Abrir Sala {BEAT_ROOMS_META[activeRoom].label} →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. STICKY STACKING STUDIO SERVICES (#services — Crivas Choreography)
      ========================================================= */}
      <section id="services" className="py-20 sm:py-28">
        <div className="mx-auto max-w-[1120px] px-5 md:px-8">
          <div className="text-center mb-14">
            <span className="section-dash" />
            <h2 className="font-display-upper mt-4 text-3xl font-bold sm:text-5xl">
              <span className="text-white">¿QUÉ NECESITA </span>
              <span className="text-white/48">TU CANCIÓN?</span>
            </h2>
          </div>

          {/* Sticky Stacking Cards Container */}
          <div className="space-y-8 pb-8">
            {STICKY_SERVICES.map((srv) => (
              <article
                key={srv.title}
                className={`crivas-card bg-[#141414] rounded-[15px] border border-white/12 md:sticky ${srv.stickyTop} grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-12 transition`}
              >
                <div className="lg:col-span-6 flex flex-col items-start">
                  <span className="section-dash" />
                  <div className="mt-4 flex flex-wrap items-baseline gap-3">
                    <h3 className="font-display-upper text-2xl sm:text-3xl font-bold text-white">
                      {srv.title}
                    </h3>
                    <span className="rounded-full bg-white/[0.07] px-3 py-0.5 font-mono text-xs text-white/80">
                      {srv.price}
                    </span>
                  </div>

                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-white/55">
                    {srv.description}
                  </p>

                  <ul className="mt-5 flex flex-wrap gap-2">
                    {srv.highlights.map((h) => (
                      <li
                        key={h}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-white/70"
                      >
                        {h}
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={`/contacto?servicio=${encodeURIComponent(
                      srv.serviceParam
                    )}`}
                    className="btn-outline-pill mt-7 inline-flex items-center gap-2 px-6 py-2.5 text-sm"
                  >
                    <span>Contactar</span>
                    <span>→</span>
                  </Link>
                </div>

                <div className="lg:col-span-6">
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-[8px] bg-black border border-white/10">
                    <img
                      src={srv.image}
                      alt={srv.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          4. "DALE PLAY" CREDITS SHOWCASE (#work — Tilted Glass Tape Cards)
      ========================================================= */}
      <section id="work" className="py-20 sm:py-28">
        <div className="mx-auto max-w-[1120px] px-5 md:px-8">
          {/* Asymmetric Split Header */}
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end mb-14">
            <div>
              <span className="section-dash" />
              <h2 className="font-display-upper mt-4 text-3xl font-bold sm:text-5xl">
                <span className="text-white">DALE PLAY. </span>
                <span className="text-white/48">+600K STREAMS.</span>
              </h2>
            </div>

            <div className="max-w-md">
              <p className="text-sm sm:text-base leading-relaxed text-white/50">
                Algunos de los proyectos oficiales en los que participé en
                producción de beat, mezcla y mastering.
              </p>
              <Link
                href="/portfolio"
                className="mt-2 inline-block text-sm font-medium text-white underline decoration-[#c2021f] underline-offset-4 hover:text-white/80"
              >
                Ver los {catalog.portfolio.length} trabajos publicados →
              </Link>
            </div>
          </div>

          {/* 3x2 Release Grid with Tilted Frosted-Glass Tape Labels */}
          <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {dalePlayReleases.map((item) => (
              <ReleaseTapeCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          5. TWO-TONE FAQ ACCORDION (#faq)
      ========================================================= */}
      <section id="faq" className="py-20 sm:py-28">
        <div className="mx-auto max-w-[1120px] px-5 md:px-8">
          <div className="text-center mb-12">
            <span className="section-dash" />
            <h2 className="font-display-upper mt-4 text-3xl font-bold sm:text-5xl">
              <span className="text-white">¿TIENES </span>
              <span className="text-white/48">PREGUNTAS?</span>
            </h2>
          </div>

          <FaqAccordion />
        </div>
      </section>

      {/* =========================================================
          6. STAGE SPOTLIGHT CLOSING CTA
      ========================================================= */}
      <section className="stage-spotlight-closing py-28 sm:py-36">
        <div className="mx-auto flex max-w-[920px] flex-col items-center px-5 text-center md:px-8">
          <span className="section-dash" />
          <h2 className="font-display-upper mt-6 text-2xl font-bold leading-tight sm:text-4xl lg:text-[2.75rem]">
            <span className="text-white">
              QUIERO ESCUCHAR LO QUE ESTÁS CREANDO,{" "}
            </span>
            <span className="text-white/48">
              CUÉNTAME LO QUE TE GUSTARÍA LOGRAR.
            </span>
          </h2>

          <div className="mt-9 flex flex-wrap justify-center gap-3.5">
            <Link
              href="/contacto"
              className="btn-crimson px-9 py-3.5 text-sm sm:text-base"
            >
              Contáctame
            </Link>
            <Link
              href="/beats"
              className="btn-outline-pill px-8 py-3.5 text-sm sm:text-base"
            >
              Ir al Beat Store
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}