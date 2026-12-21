"use client";

import React from "react";
import Link from "next/link";
import { useMarketplace } from "@/components/MarketplaceProvider";

export default function ServicesPage() {
  const { catalog } = useMarketplace();
  const waClean = catalog.settings.whatsappNumber.replace(/\D/g, "");

  const services = [
    {
      tag: "POST-PRODUCCIÓN & INGENIERÍA",
      title: "Mix & Master Profesional",
      price: "$40 - $80",
      subtitle:
        "Mezcla vocal e instrumental detallada lista para plataformas digitales (Spotify, Apple Music, YouTube).",
      features: [
        "Balance frecuencial, limpieza y edición precisa de voces",
        "Afinación vocal natural o creativa según la estética del tema",
        "EQ, compresión, saturación y efectos espaciales a medida",
        "Mastering competitivo a estándar comercial de streaming",
        "Revisiones incluidas hasta cerrar el sonido final",
      ],
      ctaText: "Reservar Mix & Master",
      waText:
        "Hola Kameeh, quiero consultar por el servicio de Mix & Master para un tema.",
    },
    {
      tag: "PRODUCCIÓN DESDE CERO",
      title: "Beat Personalizado Exclusivo",
      price: "Desde $80",
      subtitle:
        "Instrumental compuesto y diseñado a medida para potenciar tu identidad y dirección artística.",
      features: [
        "Producción 100% exclusiva (el beat es únicamente tuyo)",
        "Sesión guiada por tus referencias, tempo y registro vocal",
        "Revisiones de arreglo, drops y selección de sonidos",
        "Entrega de Trackouts / Stems separados + WAV 24-bit + MP3",
        "Cesión comercial completa para distribución ilimitada",
      ],
      ctaText: "Cotizar Beat a Medida",
      waText:
        "Hola Kameeh, quiero cotizar un Beat Personalizado exclusivo a medida.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Referencias & Demo",
      desc: "Me compartís tu maqueta, idea o referencias de sonido por WhatsApp para definir el rumbo estético.",
    },
    {
      num: "02",
      title: "Producción / Mezcla",
      desc: "Trabajo en el estudio sobre el diseño sonoro, arreglo o mezcla vocal con monitoreo calibrado.",
    },
    {
      num: "03",
      title: "Feedback & Ajustes",
      desc: "Escuchamos la primera versión juntos y pulimos cada detalle hasta que suene exactamente como buscás.",
    },
    {
      num: "04",
      title: "Entrega Master Final",
      desc: "Recibís tus masters en WAV 24-bit, versión instrumental/acapella o stems listos para subir a tiendas.",
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-6 pb-24 pt-32 md:px-8 md:pt-36">
      <div className="max-w-2xl">
        <span className="mono-label text-[#d4a853]">ESTUDIO & INGENIERÍA</span>
        <h1 className="display-heading mt-2 text-3xl font-bold text-[#f4efe6] sm:text-5xl">
          Servicios Musicales
        </h1>
        <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#a8a196]">
          Trabajemos tu próximo single o EP con calidad de industria. Podés
          traer un beat del marketplace o tu propio proyecto multipista.
        </p>
      </div>

      {/* Services Cards */}
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {services.map((srv) => (
          <article
            key={srv.title}
            className="studio-panel flex flex-col justify-between rounded-3xl p-7 sm:p-9"
          >
            <div>
              <span className="mono-label text-[#d4a853]">{srv.tag}</span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#f4efe6]">
                {srv.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#a8a196]">
                {srv.subtitle}
              </p>

              <ul className="mt-6 space-y-3 border-t border-[rgba(244,239,230,0.08)] pt-6 text-sm text-[#f4efe6]/90">
                {srv.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="text-[#d4a853] mt-0.5">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-9 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[rgba(244,239,230,0.08)] pt-6">
              <div>
                <span className="mono-label text-[#706a60]">INVERSIÓN</span>
                <p className="mt-0.5 text-3xl font-bold text-[#d4a853]">
                  {srv.price}{" "}
                  <span className="text-xs font-normal text-[#a8a196]">
                    {catalog.settings.currencyLabel}
                  </span>
                </p>
              </div>
              <a
                href={`https://wa.me/${waClean}?text=${encodeURIComponent(
                  srv.waText
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold rounded-full px-7 py-3.5 text-center text-sm"
              >
                {srv.ctaText} →
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* Pack Full Single Banner */}
      <div className="studio-panel mt-8 rounded-3xl p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <span className="mono-label text-[#d4a853]">
            PACK SINGLE COMPLETO
          </span>
          <h2 className="mt-1.5 text-2xl font-bold text-[#f4efe6]">
            ¿Compraste un beat del Marketplace y querés mezclarlo conmigo?
          </h2>
          <p className="mt-2 text-sm text-[#a8a196]">
            Al trabajar sobre mis propias sesiones y stems nativos del beat,
            logramos una integración vocal mucho más profunda y precio especial
            por pack.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/beats"
            className="btn-studio rounded-full px-6 py-3 text-sm font-medium"
          >
            Elegir Beat
          </Link>
          <a
            href={`https://wa.me/${waClean}?text=${encodeURIComponent(
              "Hola Kameeh! Quiero consultar por un Pack de Beat + Mix & Master."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold rounded-full px-6 py-3 text-sm"
          >
            Consultar Pack →
          </a>
        </div>
      </div>

      {/* Workflow */}
      <section className="mt-20">
        <span className="mono-label text-[#d4a853]">MÉTODO DE TRABAJO</span>
        <h2 className="section-heading mt-2 text-2xl sm:text-3xl font-bold text-[#f4efe6]">
          Cómo trabajamos tu lanzamiento
        </h2>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((st) => (
            <div key={st.num} className="studio-panel rounded-2xl p-6">
              <span className="font-mono text-sm font-bold text-[#d4a853]">
                {st.num}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-[#f4efe6]">
                {st.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#a8a196]">
                {st.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}