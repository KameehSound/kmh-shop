"use client";

import React from "react";
import Link from "next/link";
import { FaqAccordion } from "@/components/FaqAccordion";

const SERVICES_LIST = [
  {
    code: "01 · INGENIERÍA DE AUDIO",
    title: "MEZCLA & MASTERING",
    price: "$40 - $80 USD",
    subtitle:
      "Mezcla vocal e instrumental detallada para plataformas digitales (Spotify, Apple Music, YouTube), adaptada tanto al peso del Urbano/Trap como a la dinámica orgánica del Rock & Indie.",
    features: [
      "Balance frecuencial, limpieza y edición precisa de voces e instrumentos",
      "Afinación vocal natural u orgánica según el estilo del tema",
      "EQ, compresión, saturación y diseño espacial tridimensional",
      "Mastering final competitivo respetando la dinámica real del track",
      "Rondas de revisión incluidas hasta cerrar la mezcla definitiva",
    ],
    image: "/studio/mix-console.jpg",
    serviceParam: "Mezcla & Mastering",
  },
  {
    code: "02 · COMPOSICIÓN 1 DE 1",
    title: "INSTRUMENTAL PERSONALIZADO",
    price: "Desde $80 USD",
    subtitle:
      "Instrumental compuesto desde cero para tu proyecto — ya sea un track de Indie Rock / Alt Rock / Post-Punk con guitarras y baterías vivas, o un beat de Trap, Drill o R&B.",
    features: [
      "Producción 100% exclusiva (el instrumental es únicamente tuyo)",
      "Sesión guiada por tus referencias sonoras, tempo y registro vocal",
      "Revisiones de estructura, arreglos y diseño sonoro",
      "Entrega de Trackouts / Stems separados + WAV 24-bit + MP3",
      "Cesión comercial completa para distribución ilimitada",
    ],
    image: "/studio/custom-beat.jpg",
    serviceParam: "Beat Personalizado",
  },
  {
    code: "03 · SINGLE INTEGRAL",
    title: "PRODUCCIÓN COMPLETA (FULL SINGLE)",
    price: "Cotización a medida",
    subtitle:
      "Para trabajar tu lanzamiento de principio a fin: composición del instrumental exclusivo + dirección vocal + arreglos + mezcla + mastering.",
    features: [
      "Cohesión total mezclando desde las sesiones multipista nativas",
      "Dirección artística en estructura, capas de guitarras/synths y coros",
      "Entrega de Master principal, instrumental, acapella y pista de show",
    ],
    image: "/studio/full-production.jpg",
    serviceParam: "Producción Completa",
  },
];

export default function ServicesPage() {
  return (
    <main className="kameeh-hero-atmosphere min-h-screen bg-[#06090f] pb-24 pt-28 sm:pt-36">
      <div className="mx-auto max-w-[1160px] px-5 md:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="section-tag">SERVICIOS DE ESTUDIO</span>
          <h1 className="font-display-upper mt-3 text-4xl font-bold sm:text-6xl">
            <span className="text-white">INGENIERÍA Y PRODUCCIÓN </span>
            <span className="text-slate-400">A MEDIDA.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-400">
            Soluciones de estudio pensadas tanto para artistas de Urbano &amp;
            Trap como para bandas y solistas de Rock &amp; Indie.
          </p>
        </div>

        <div className="mt-14 space-y-8">
          {SERVICES_LIST.map((srv) => (
            <article
              key={srv.title}
              className="kmh-card grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-12"
            >
              <div className="lg:col-span-6 flex flex-col items-start">
                <span className="font-mono text-xs uppercase tracking-widest text-[#7dd3fc]">
                  {srv.code}
                </span>
                <div className="mt-3 flex flex-wrap items-baseline gap-3">
                  <h2 className="font-display-upper text-2xl sm:text-3xl font-bold text-white">
                    {srv.title}
                  </h2>
                  <span className="rounded-full bg-slate-900 border border-slate-800 px-3 py-0.5 font-mono text-xs text-slate-200">
                    {srv.price}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {srv.subtitle}
                </p>

                <ul className="mt-5 space-y-2 text-xs sm:text-sm text-slate-200">
                  {srv.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#38bdf8] font-bold">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href={`/contacto?servicio=${encodeURIComponent(
                      srv.serviceParam
                    )}`}
                    className="btn-cobalt px-7 py-3 text-sm"
                  >
                    Consultar por {srv.title.split(" ")[0]} →
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-[#070b14] border border-slate-800">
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

        <section className="mt-24">
          <div className="text-center mb-12">
            <span className="section-tag">RESPUESTAS RÁPIDAS</span>
            <h2 className="font-display-upper mt-3 text-3xl font-bold sm:text-4xl">
              <span className="text-white">PREGUNTAS </span>
              <span className="text-slate-400">FRECUENTES.</span>
            </h2>
          </div>
          <FaqAccordion />
        </section>
      </div>
    </main>
  );
}