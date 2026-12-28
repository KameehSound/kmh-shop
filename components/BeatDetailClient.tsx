"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BEAT_ROOMS_META,
  type Beat,
  type LicenseTierId,
  getBeatLicensePrice,
  getBeatRoom,
} from "@/lib/types";
import { useMarketplace } from "./MarketplaceProvider";
import { BeatCard } from "./BeatCard";

function generateDetailBars(seedStr: string, count = 48): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    hash ^= i + 23;
    hash = Math.imul(hash, 16777619);
    bars.push(((hash >>> 0) % 74) + 22);
  }
  return bars;
}

export function BeatDetailClient({
  beatId,
  initialBeat,
}: {
  beatId: string;
  initialBeat: Beat | null;
}) {
  const {
    catalog,
    currentBeat,
    isPlaying,
    currentTime,
    duration,
    playBeat,
    seekTo,
    addToCart,
    openCart,
    setActiveRoom,
    showToast,
  } = useMarketplace();

  const beat = useMemo(
    () => catalog.beats.find((b) => b.id === beatId) || initialBeat,
    [beatId, catalog.beats, initialBeat]
  );

  const [selectedTierId, setSelectedTierId] = useState<LicenseTierId>("wav");

  useEffect(() => {
    if (beat) {
      setSelectedTierId(beat.exclusiveOnly ? "exclusive" : "wav");
      setActiveRoom(getBeatRoom(beat));
    }
  }, [beat, setActiveRoom]);

  const bars = useMemo(
    () => generateDetailBars(beat?.id || beatId, 48),
    [beat?.id, beatId]
  );

  if (!beat) {
    return (
      <main className="stage-spotlight-hero min-h-screen bg-black pb-24 pt-32 sm:pt-40">
        <div className="mx-auto max-w-xl px-5 text-center">
          <div className="crivas-card p-10">
            <span className="section-dash" />
            <h1 className="font-display-upper mt-4 text-2xl sm:text-3xl font-black text-white">
              BEAT NO ENCONTRADO
            </h1>
            <p className="mt-3 text-sm text-white/55">
              Puede que este instrumental ya se haya vendido en exclusivo o que
              el enlace haya cambiado.
            </p>
            <Link
              href="/beats"
              className="btn-crimson mt-7 inline-flex px-7 py-3 text-sm"
            >
              Ir al Beat Store →
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const room = getBeatRoom(beat);
  const roomMeta = BEAT_ROOMS_META[room];
  const isCurrent = currentBeat?.id === beat.id;
  const activePlaying = isCurrent && isPlaying;
  const progressRatio =
    isCurrent && duration > 0 ? Math.min(1, currentTime / duration) : 0;

  const availableLicenses = beat.exclusiveOnly
    ? catalog.licenses.filter((l) => l.id === "exclusive")
    : catalog.licenses;

  const activeLicense =
    availableLicenses.find((l) => l.id === selectedTierId) ||
    availableLicenses[0];
  const activePrice = activeLicense
    ? getBeatLicensePrice(beat, activeLicense)
    : 39;

  const relatedRoomBeats = catalog.beats
    .filter((b) => b.id !== beat.id && !b.soldOut && getBeatRoom(b) === room)
    .slice(0, 4);

  const handleCopyBeatLink = () => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://www.kameeh.shop";
    const url = `${origin}/beats/${beat.id}`;
    navigator.clipboard?.writeText(url);
    showToast(`Enlace directo de "${beat.title}" copiado`);
  };

  return (
    <main className="stage-spotlight-hero min-h-screen bg-black pb-28 pt-28 sm:pt-36">
      <div className="mx-auto max-w-[1120px] px-5 md:px-8">
        {/* Top Breadcrumb + Copy Direct Link */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/beats?sala=${room}`}
            className="text-xs sm:text-sm text-white/60 hover:text-white transition"
          >
            ← Volver a Sala {roomMeta.label}
          </Link>

          <button
            type="button"
            onClick={handleCopyBeatLink}
            className="btn-outline-pill flex items-center gap-2 px-4 py-1.5 text-xs font-medium cursor-pointer"
          >
            <span>🔗 Copiar enlace de este beat</span>
          </button>
        </div>

        {/* Main Beat Spotlight & Direct Licensing Console */}
        <div className="crivas-card p-5 sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Cover Art + Play Trigger + Metadata */}
            <div className="lg:col-span-5 space-y-5">
              <div className="group relative aspect-square w-full overflow-hidden rounded-[14px] border border-white/15 bg-[#0a0a0a]">
                <img
                  src={beat.coverUrl}
                  alt={beat.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#c2021f] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    Sala {roomMeta.label}
                  </span>
                  {beat.soldOut ? (
                    <span className="rounded-full bg-black/85 border border-white/20 px-3 py-1 text-[10px] font-bold uppercase text-white/65">
                      Vendido
                    </span>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => playBeat(beat)}
                  aria-label={
                    activePlaying
                      ? `Pausar ${beat.title}`
                      : `Escuchar ${beat.title}`
                  }
                  className={`absolute inset-0 m-auto flex h-18 w-18 items-center justify-center rounded-full text-xl font-bold shadow-2xl transition cursor-pointer ${
                    activePlaying
                      ? "bg-[#c2021f] text-white scale-105"
                      : "bg-white text-black hover:bg-[#c2021f] hover:text-white"
                  }`}
                >
                  {activePlaying ? "❚❚" : "▶"}
                </button>

                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-xs font-mono text-white/90">
                  <span className="rounded-[6px] bg-black/75 backdrop-blur-md border border-white/10 px-2.5 py-1">
                    {beat.bpm} BPM
                  </span>
                  <span className="rounded-[6px] bg-black/75 backdrop-blur-md border border-white/10 px-2.5 py-1">
                    {beat.key}
                  </span>
                </div>
              </div>

              {/* Interactive Waveform Scrubber */}
              <div className="rounded-[12px] bg-[#0d0d0d] border border-white/10 p-3.5">
                <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-white/45">
                  <span>
                    {activePlaying
                      ? "● REPRODUCIENDO PREVIEW"
                      : "▶ TOCÁ PARA ESCUCHAR"}
                  </span>
                  <span>{beat.genre.toUpperCase()}</span>
                </div>
                <div
                  onClick={(e) => {
                    if (!isCurrent) {
                      playBeat(beat);
                      return;
                    }
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.max(
                      0,
                      Math.min(1, (e.clientX - rect.left) / rect.width)
                    );
                    seekTo(ratio * (duration || 0));
                  }}
                  className="flex h-12 w-full cursor-pointer items-center gap-[3px]"
                >
                  {bars.map((h, idx) => {
                    const filled = isCurrent && idx / bars.length <= progressRatio;
                    return (
                      <span
                        key={idx}
                        style={{ height: `${h}%` }}
                        className={`flex-1 rounded-full transition-colors ${
                          filled
                            ? "bg-[#c2021f]"
                            : "bg-white/20 hover:bg-white/35"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {beat.tags && beat.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {beat.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-white/[0.05] border border-white/10 px-3 py-1 text-xs text-white/60"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Title + 4 License Cards + Instant Checkout */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="section-dash" />
                <h1 className="font-display-upper mt-3 text-3xl sm:text-5xl font-black text-white">
                  {beat.title}
                </h1>
                <p className="mt-2 text-sm text-white/55">
                  Producido por <strong className="text-white">Kameeh</strong> ·{" "}
                  {beat.genre} · {beat.bpm} BPM · {beat.key} · Entrega inmediata
                  sin marcas de voz.
                </p>
              </div>

              {beat.soldOut ? (
                <div className="rounded-[14px] bg-[#0d0d0d] border border-white/15 p-6 text-center">
                  <p className="font-display-upper text-lg font-bold text-white">
                    ESTE BEAT YA FUE ADQUIRIDO EN EXCLUSIVA
                  </p>
                  <p className="mt-1.5 text-xs text-white/50">
                    Podés explorar otros instrumentales disponibles abajo o
                    encargar uno personalizado 1 de 1.
                  </p>
                  <Link
                    href="/contacto?servicio=Beat%20Personalizado"
                    className="btn-crimson mt-5 inline-flex px-6 py-3 text-xs"
                  >
                    Encargar beat similar a medida →
                  </Link>
                </div>
              ) : (
                <>
                  {/* License Picker Grid */}
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="mono-label text-white/55">
                        ELEGÍ TU LICENCIA
                      </span>
                      {catalog.promo?.enabled && (
                        <span className="rounded-full bg-[#c2021f]/20 border border-[#c2021f]/45 px-3 py-0.5 text-[11px] font-semibold text-[#ff3b56]">
                          ★ {catalog.promo.title}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {availableLicenses.map((tier) => {
                        const price = getBeatLicensePrice(beat, tier);
                        const selected = activeLicense?.id === tier.id;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => setSelectedTierId(tier.id)}
                            className={`flex flex-col justify-between rounded-[12px] p-4 text-left transition cursor-pointer border ${
                              selected
                                ? "bg-[#1d1214] border-[#c2021f] shadow-[0_0_0_1px_rgba(194,2,31,0.5)]"
                                : "bg-[#0d0d0d] border-white/10 hover:border-white/25"
                            }`}
                          >
                            {tier.badge && (
                              <span
                                className={`self-start rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider mb-2 ${
                                  selected
                                    ? "bg-[#c2021f] text-white"
                                    : "bg-white/10 text-white/75"
                                }`}
                              >
                                {tier.badge}
                              </span>
                            )}
                            <div className="flex w-full items-baseline justify-between gap-2">
                              <span className="font-display-upper font-bold text-base text-white">
                                {tier.name}
                              </span>
                              <span className="text-xl font-black text-white">
                                ${price}
                                <span className="ml-1 text-[11px] font-normal text-white/50">
                                  {catalog.settings.currencyLabel}
                                </span>
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs text-white/65">
                              {tier.filesIncluded}
                            </p>
                            <p className="mt-0.5 text-[11px] text-white/40">
                              {tier.streamsLimit}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active License Features */}
                  {activeLicense && (
                    <div className="rounded-[12px] bg-[#0d0d0d] border border-white/10 p-4">
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="mono-label text-white/55">
                          INCLUIDO EN {activeLicense.name.toUpperCase()}
                        </span>
                        <span className="text-xs font-medium text-[#ff3b56]">
                          {activeLicense.isExclusive
                            ? "Cesión exclusiva 1 de 1"
                            : "Archivos sin marcas de voz"}
                        </span>
                      </div>
                      <ul className="grid sm:grid-cols-2 gap-2 text-xs text-white/80">
                        {activeLicense.features.map((feat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[#c2021f] font-bold">✓</span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Direct Buy Now & Add to Cart Buttons */}
                  {activeLicense && (
                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(beat.id, activeLicense.id);
                          openCart();
                        }}
                        className="btn-crimson flex-1 py-4 px-6 text-sm sm:text-base cursor-pointer"
                      >
                        Comprar ahora · ${activePrice}{" "}
                        {catalog.settings.currencyLabel}
                      </button>

                      <button
                        type="button"
                        onClick={() => addToCart(beat.id, activeLicense.id)}
                        className="btn-outline-pill py-4 px-6 text-sm font-semibold cursor-pointer"
                      >
                        + Sumar al carrito
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-white/45">
                    Pagos disponibles por{" "}
                    <strong className="text-white/80">Mercado Pago</strong>{" "}
                    (Argentina),{" "}
                    <strong className="text-white/80">
                      Transferencia SPEI / CLABE
                    </strong>{" "}
                    (México) y <strong className="text-white/80">PayPal</strong>{" "}
                    (Internacional).
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Same-Room Related Beats (never mixes genres, boosts 2+1 promo) */}
        {relatedRoomBeats.length > 0 && (
          <section className="mt-16">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="section-dash" />
                <h2 className="font-display-upper mt-3 text-2xl sm:text-3xl font-black text-white">
                  MÁS DE LA SALA {roomMeta.label.toUpperCase()}{" "}
                  <span className="text-white/45">(COMBINÁ 2+1 GRATIS)</span>
                </h2>
              </div>
              <Link
                href={`/beats?sala=${room}`}
                className="text-xs sm:text-sm text-white/60 hover:text-white underline decoration-[#c2021f] underline-offset-4"
              >
                Ver toda la sala {roomMeta.label} →
              </Link>
            </div>

            <div className="space-y-2.5">
              {relatedRoomBeats.map((b, idx) => (
                <BeatCard key={b.id} beat={b} index={idx} variant="row" />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
