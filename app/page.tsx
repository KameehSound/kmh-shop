"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMarketplace } from "@/components/MarketplaceProvider";
import { BeatCard } from "@/components/BeatCard";
import type { PortfolioItem } from "@/lib/types";

function PortfolioVideoCard({ item }: { item: PortfolioItem }) {
  const [playing, setPlaying] = useState(false);

  return (
    <article className="studio-panel studio-panel-interactive overflow-hidden rounded-2xl p-4">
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
            <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition" />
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
          <h3 className="text-base font-semibold text-[#f4efe6]">
            {item.title}
          </h3>
          <p className="mt-1 text-xs text-[#d4a853]">{item.role}</p>
        </div>
      </div>
    </article>
  );
}

export default function HomePage() {
  const { catalog, playBeat, currentBeat, isPlaying } = useMarketplace();

  const featuredBeats = catalog.beats
    .filter((b) => b.featured && !b.soldOut)
    .slice(0, 6);
  const displayBeats =
    featuredBeats.length > 0 ? featuredBeats : catalog.beats.slice(0, 6);

  const heroSpotlightBeat = displayBeats[0] || catalog.beats[0];
  const featuredPortfolio = catalog.portfolio
    .filter((p) => p.featured)
    .slice(0, 3);

  const waClean = catalog.settings.whatsappNumber.replace(/\D/g, "");

  return (
    <main className="pt-28 md:pt-32">
      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-6 md:px-8 md:pb-28 md:pt-10">
        {/* Warm ambient studio glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 right-10 h-96 w-96 rounded-full bg-[#d4a853]/10 blur-[130px]"
        />

        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="lg:col-span-7">
            <p className="mono-label text-[#d4a853]">
              KAMEEH • BEAT STORE & SOUND STUDIO
            </p>

            <h1 className="display-heading mt-4 text-4xl font-bold text-[#f4efe6] sm:text-6xl lg:text-[4.1rem]">
              Transformando ideas en sonido de estudio.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#a8a196] sm:text-lg">
              Catálogo oficial de beats listos para grabar con licencias
              instantáneas MP3, WAV, Trackouts y Exclusivas. Mezcla y mastering
              profesional con más de 100 lanzamientos y +600.000 reproducciones.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/beats"
                id="hero-explore-beats-cta"
                className="btn-gold rounded-full px-7 py-3.5 text-sm sm:text-base"
              >
                Explorar Beat Store →
              </Link>

              {heroSpotlightBeat && (
                <button
                  type="button"
                  id="hero-listen-spotlight-btn"
                  onClick={() => playBeat(heroSpotlightBeat)}
                  className="btn-studio flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm sm:text-base font-medium cursor-pointer"
                >
                  <span className="text-[#d4a853]">
                    {currentBeat?.id === heroSpotlightBeat.id && isPlaying
                      ? "❚❚"
                      : "▶"}
                  </span>
                  <span>Escuchar &ldquo;{heroSpotlightBeat.title}&rdquo;</span>
                </button>
              )}
            </div>

            {/* Studio Stats */}
            <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-[rgba(244,239,230,0.08)] pt-8 max-w-lg">
              <div>
                <dt className="mono-label text-[#706a60]">PROYECTOS</dt>
                <dd className="mt-1 text-2xl font-bold text-[#f4efe6] sm:text-3xl">
                  +100
                </dd>
              </div>
              <div>
                <dt className="mono-label text-[#706a60]">STREAMS</dt>
                <dd className="mt-1 text-2xl font-bold text-[#f4efe6] sm:text-3xl">
                  +600K
                </dd>
              </div>
              <div>
                <dt className="mono-label text-[#706a60]">LICENCIAS</dt>
                <dd className="mt-1 whitespace-nowrap text-2xl font-bold text-[#d4a853] sm:text-3xl">
                  $24+
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Signature 3D Producer Showcase */}
          <div className="lg:col-span-5">
            <div className="studio-panel relative overflow-hidden rounded-3xl p-3">
              <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-2xl bg-[#16161b]">
                <img
                  src="/covers/kmh 2.png"
                  alt="Kameeh Producer 3D Avatar"
                  className="h-full w-full object-cover object-right"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-black/25 to-transparent" />

                {heroSpotlightBeat && (
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl bg-[#0e0e12]/90 backdrop-blur-xl border border-[rgba(244,239,230,0.12)] p-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={heroSpotlightBeat.coverUrl}
                        alt={heroSpotlightBeat.title}
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <span className="mono-label text-[10px] text-[#d4a853]">
                          DESTACADO EN TIENDA
                        </span>
                        <p className="truncate text-sm font-semibold text-[#f4efe6]">
                          {heroSpotlightBeat.title}
                        </p>
                        <p className="text-xs text-[#a8a196]">
                          {heroSpotlightBeat.genre} • {heroSpotlightBeat.bpm} BPM
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => playBeat(heroSpotlightBeat)}
                      aria-label={`Reproducir ${heroSpotlightBeat.title}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#d4a853] text-[#09090b] font-bold cursor-pointer hover:bg-[#e4bc6c] transition"
                    >
                      {currentBeat?.id === heroSpotlightBeat.id && isPlaying
                        ? "❚❚"
                        : "▶"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED BEAT MARKETPLACE SECTION */}
      <section
        id="marketplace-preview"
        className="border-y border-[rgba(244,239,230,0.07)] bg-[#0d0d11] py-20"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="mono-label text-[#d4a853]">
                CATÁLOGO OFICIAL
              </span>
              <h2 className="section-heading mt-2 text-3xl font-bold text-[#f4efe6] sm:text-4xl">
                Beats destacados listos para grabar
              </h2>
            </div>
            <Link
              href="/beats"
              className="btn-studio self-start sm:self-auto rounded-full px-5 py-2.5 text-sm font-medium"
            >
              Ver los {catalog.beats.length} beats y filtros →
            </Link>
          </div>

          <div className="space-y-3">
            {displayBeats.map((beat, idx) => (
              <BeatCard key={beat.id} beat={beat} index={idx} variant="row" />
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              href="/beats"
              className="btn-gold rounded-full px-8 py-3.5 text-sm"
            >
              Abrir Marketplace Completo ({catalog.beats.length} Beats)
            </Link>
          </div>
        </div>
      </section>

      {/* LICENSE COMPARISON SECTION */}
      <section className="mx-auto max-w-7xl px-6 py-24 md:px-8">
        <div className="max-w-2xl">
          <span className="mono-label text-[#d4a853]">
            LICENCIAS TRANSPARENTES
          </span>
          <h2 className="section-heading mt-2 text-3xl font-bold text-[#f4efe6] sm:text-4xl">
            Elegí el formato exacto para tu lanzamiento
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#a8a196]">
            Todas las licencias se entregan sin marcas de voz y listas para
            distribuir en Spotify, Apple Music y YouTube.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {catalog.licenses.map((tier) => (
            <div
              key={tier.id}
              className={`studio-panel flex flex-col justify-between rounded-2xl p-6 ${
                tier.badge === "Más elegida"
                  ? "border-[#d4a853]/50"
                  : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 min-h-[24px]">
                  <span className="mono-label text-[#a8a196]">
                    {tier.shortName}
                  </span>
                  {tier.badge && (
                    <span className="rounded-full bg-[#d4a853]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#d4a853]">
                      {tier.badge}
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-xl font-bold text-[#f4efe6]">
                  {tier.name}
                </h3>

                <p className="mt-3 text-3xl font-bold text-[#d4a853]">
                  ${tier.defaultPrice}
                  <span className="ml-1.5 text-xs font-normal text-[#a8a196]">
                    {catalog.settings.currencyLabel}
                  </span>
                </p>

                <p className="mt-2 text-xs font-medium text-[#f4efe6]/85">
                  {tier.filesIncluded}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-[rgba(244,239,230,0.08)] pt-5 text-xs text-[#a8a196]">
                  {tier.features.map((f, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#d4a853]">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/beats"
                className="btn-studio mt-6 block w-full rounded-full py-2.5 text-center text-xs font-semibold"
              >
                Elegir un beat →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* PORTFOLIO HIGHLIGHTS */}
      <section className="border-t border-[rgba(244,239,230,0.07)] bg-[#0d0d11] py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="mono-label text-[#d4a853]">CRÉDITOS REALES</span>
              <h2 className="section-heading mt-2 text-3xl font-bold text-[#f4efe6] sm:text-4xl">
                Trabajos publicados por artistas
              </h2>
            </div>
            <Link
              href="/portfolio"
              className="btn-studio self-start sm:self-auto rounded-full px-5 py-2.5 text-sm font-medium"
            >
              Ver los {catalog.portfolio.length} créditos →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featuredPortfolio.map((item) => (
              <PortfolioVideoCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* STUDIO SERVICES */}
      <section className="mx-auto max-w-7xl px-6 py-24 md:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="mono-label text-[#d4a853]">SERVICIOS DE ESTUDIO</span>
          <h2 className="section-heading mt-2 text-3xl font-bold text-[#f4efe6] sm:text-4xl">
            Llevá tu tema al estándar comercial
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#a8a196]">
            Además del marketplace de beats, trabajo mano a mano en la mezcla,
            mastering o producción desde cero de tu próximo lanzamiento.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 max-w-5xl mx-auto">
          <div className="studio-panel flex flex-col justify-between rounded-2xl p-7">
            <div>
              <span className="mono-label text-[#d4a853]">POST-PRODUCCIÓN</span>
              <h3 className="mt-2 text-2xl font-bold text-[#f4efe6]">
                Mix & Master Profesional
              </h3>
              <p className="mt-2 text-sm text-[#a8a196]">
                Mezcla vocal e instrumental detallada, lista para competir en
                Spotify, Apple Music y YouTube.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-[#f4efe6]/85">
                <li className="flex items-center gap-2">
                  <span className="text-[#d4a853]">✓</span> Balance y afinación
                  vocal profesional
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#d4a853]">✓</span> EQ, compresión
                  analógica virtual y diseño espacial
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#d4a853]">✓</span> Master final al
                  loudness competitivo de streaming
                </li>
              </ul>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-[rgba(244,239,230,0.08)] pt-5">
              <div>
                <span className="block text-xs text-[#706a60]">Inversión</span>
                <span className="text-2xl font-bold text-[#d4a853]">
                  $40 - $80{" "}
                  <span className="text-xs font-normal text-[#a8a196]">
                    USD
                  </span>
                </span>
              </div>
              <a
                href={`https://wa.me/${waClean}?text=${encodeURIComponent(
                  "Hola Kameeh, quiero consultar por el servicio de Mix & Master"
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold rounded-full px-6 py-2.5 text-sm"
              >
                Reservar por WhatsApp
              </a>
            </div>
          </div>

          <div className="studio-panel flex flex-col justify-between rounded-2xl p-7">
            <div>
              <span className="mono-label text-[#d4a853]">100% A MEDIDA</span>
              <h3 className="mt-2 text-2xl font-bold text-[#f4efe6]">
                Beat Personalizado Exclusivo
              </h3>
              <p className="mt-2 text-sm text-[#a8a196]">
                Producción construida desde cero a partir de tus referencias,
                rango vocal e identidad artística.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-[#f4efe6]/85">
                <li className="flex items-center gap-2">
                  <span className="text-[#d4a853]">✓</span> Beat 100% exclusivo
                  (nadie más lo tendrá)
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#d4a853]">✓</span> Revisiones de
                  estructura y sonido incluidas
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#d4a853]">✓</span> Entrega de Stems
                  separados + WAV + uso comercial total
                </li>
              </ul>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-[rgba(244,239,230,0.08)] pt-5">
              <div>
                <span className="block text-xs text-[#706a60]">Inversión</span>
                <span className="text-2xl font-bold text-[#d4a853]">
                  Desde $80{" "}
                  <span className="text-xs font-normal text-[#a8a196]">
                    USD
                  </span>
                </span>
              </div>
              <a
                href={`https://wa.me/${waClean}?text=${encodeURIComponent(
                  "Hola Kameeh, quiero cotizar un Beat Personalizado exclusivo"
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold rounded-full px-6 py-2.5 text-sm"
              >
                Cotizar proyecto
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}