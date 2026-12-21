"use client";

import React from "react";
import Link from "next/link";
import { FaqAccordion } from "@/components/FaqAccordion";

const SERVICES_LIST = [
  {
    title: "MEZCLA & MASTERING",
    price: "$40 - $80 USD",
    subtitle:
      "Mezcla vocal e instrumental detallada lista para plataformas digitales (Spotify, Apple Music, YouTube) con claridad, pegada y carácter.",
    features: [
      "Balance frecuencial, limpieza y edición precisa de voces",
      "Afinación vocal natural o moderna según la identidad del track",
      "EQ, compresión, saturación y diseño espacial tridimensional",
      "Mastering final al estándar comercial competitivo",
      "Revisiones incluidas hasta cerrar la mezcla definitiva",
    ],
    image: "/studio/mix-console.jpg",
    serviceParam: "Mezcla & Mastering",
  },
  {
    title: "BEAT PERSONALIZADO",
    price: "Desde $80 USD",
    subtitle:
      "Instrumental compuesto y diseñado desde cero para potenciar tu voz y dirección artística, con cesión exclusiva 1 de 1.",
    features: [
      "Producción 100% exclusiva (el beat es únicamente tuyo)",
      "Sesión guiada por tus referencias, tempo y registro vocal",
      "Revisiones de estructura, drops y selección de sonidos",
      "Entrega de Trackouts / Stems separados + WAV 24-bit + MP3",
      "Derechos comerciales completos para distribución ilimitada",
    ],
    image: "/studio/custom-beat.jpg",
    serviceParam: "Beat Personalizado",
  },
  {
    title: "PRODUCCIÓN COMPLETA (FULL SINGLE)",
    price: "Cotización a medida",
    subtitle:
      "Si querés trabajar tu sencillo completo de principio a fin: producción del beat exclusivo + dirección vocal + mezcla + mastering.",
    features: [
      "Cohesión total al mezclar desde las sesiones nativas del beat",
      "Asesoría en estructura comercial, arreglos y coros",
      "Entrega de Master principal, instrumental, acapella y performance",
    ],
    image: "/studio/full-production.jpg",
    serviceParam: "Producción Completa",
  },
];

export default function ServicesPage() {
  return (
    <main className="stage-spotlight-hero min-h-screen bg-black pb-24 pt-28 sm:pt-36">
      <div className="mx-auto max-w-[1120px] px-5 md:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="section-dash" />
          <h1 className="font-display-upper mt-4 text-4xl font-black sm:text-6xl">
            <span className="text-white">¿QUÉ NECESITA </span>
            <span className="text-white/48">TU CANCIÓN?</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-white/55">
            Servicios de ingeniería y producción musical a medida para que tu
            próximo lanzamiento compita al nivel de las grandes playlists.
          </p>
        </div>

        {/* Detailed Horizontal Studio Cards */}
        <div className="mt-14 space-y-8">
          {SERVICES_LIST.map((srv) => (
            <article
              key={srv.title}
              className="crivas-card grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-12"
            >
              <div className="lg:col-span-6 flex flex-col items-start">
                <span className="section-dash" />
                <div className="mt-4 flex flex-wrap items-baseline gap-3">
                  <h2 className="font-display-upper text-2xl sm:text-3xl font-bold text-white">
                    {srv.title}
                  </h2>
                  <span className="rounded-full bg-white/[0.08] px-3 py-0.5 font-mono text-xs text-white/85">
                    {srv.price}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-white/55">
                  {srv.subtitle}
                </p>

                <ul className="mt-5 space-y-2 text-xs sm:text-sm text-white/80">
                  {srv.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#c2021f] font-bold">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href={`/contacto?servicio=${encodeURIComponent(
                      srv.serviceParam
                    )}`}
                    className="btn-crimson px-7 py-3 text-sm"
                  >
                    Solicitar {srv.title.split(" ")[0]} →
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-black border border-white/10">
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

        {/* FAQ */}
        <section className="mt-24">
          <div className="text-center mb-12">
            <span className="section-dash" />
            <h2 className="font-display-upper mt-4 text-3xl font-bold sm:text-4xl">
              <span className="text-white">PREGUNTAS </span>
              <span className="text-white/48">FRECUENTES.</span>
            </h2>
          </div>
          <FaqAccordion />
        </section>
      </div>
    </main>
  );
}