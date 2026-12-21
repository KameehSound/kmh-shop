"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMarketplace } from "@/components/MarketplaceProvider";
import { FaqAccordion } from "@/components/FaqAccordion";

const SERVICE_OPTIONS = [
  "Mezcla & Mastering",
  "Beat Personalizado (Rock / Indie)",
  "Beat Personalizado (Urbano / Trap)",
  "Beat Personalizado",
  "Producción Completa",
  "Licencia / Beat Exclusivo",
  "Consulta General",
];

function ContactIntakeForm() {
  const { catalog } = useMarketplace();
  const searchParams = useSearchParams();
  const waClean = catalog.settings.whatsappNumber.replace(/\D/g, "");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState("Mezcla & Mastering");
  const [projectTitle, setProjectTitle] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const incoming = searchParams.get("servicio");
    if (incoming) {
      const match = SERVICE_OPTIONS.find(
        (opt) => opt.toLowerCase() === incoming.toLowerCase()
      );
      setService(match || incoming);
    }
  }, [searchParams]);

  const buildInquiryText = () => {
    return [
      `Hola Kameeh! Soy ${name.trim() || "un artista"}.`,
      `Servicio de interés: ${service}`,
      projectTitle.trim() ? `Proyecto / Canción: ${projectTitle.trim()}` : null,
      email.trim() ? `Email: ${email.trim()}` : null,
      "",
      message.trim() || "Me gustaría trabajar mi próximo lanzamiento con vos.",
    ]
      .filter(Boolean)
      .join("\n");
  };

  const handleSubmitWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const url = `https://wa.me/${waClean}?text=${encodeURIComponent(
      buildInquiryText()
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const mailtoUrl = `mailto:${
    catalog.settings.contactEmail
  }?subject=${encodeURIComponent(
    `${service} — ${projectTitle.trim() || name.trim() || "Proyecto Musical"}`
  )}&body=${encodeURIComponent(buildInquiryText())}`;

  return (
    <div className="mx-auto mt-10 max-w-[660px]">
      <form
        onSubmit={handleSubmitWhatsApp}
        className="kmh-card p-6 sm:p-9 space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-xs font-medium text-slate-300 mb-2"
            >
              Nombre / Proyecto Artístico *
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre o banda"
              className="w-full rounded-[10px] bg-[#151f32] border border-slate-700/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-medium text-slate-300 mb-2"
            >
              Email *
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              className="w-full rounded-[10px] bg-[#151f32] border border-slate-700/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-type"
              className="block text-xs font-medium text-slate-300 mb-2"
            >
              Servicio de interés *
            </label>
            <select
              id="contact-type"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="w-full rounded-[10px] bg-[#151f32] border border-slate-700/80 px-4 py-3 text-sm text-white focus:border-[#38bdf8] focus:outline-none"
            >
              {SERVICE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="contact-title"
              className="block text-xs font-medium text-slate-300 mb-2"
            >
              Canción o EP
            </label>
            <input
              id="contact-title"
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="Ej. Single Rock Indie / EP 4 tracks"
              className="w-full rounded-[10px] bg-[#151f32] border border-slate-700/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-xs font-medium text-slate-300 mb-2"
          >
            Contame de tu proyecto *
          </label>
          <textarea
            id="contact-message"
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Estilo (Rock Indie, Trap, R&B, etc.), referencias sonoras, cantidad de pistas o fecha estimada..."
            className="w-full rounded-[10px] bg-[#151f32] border border-slate-700/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          id="contact-send-whatsapp-btn"
          className="btn-cobalt w-full py-3.5 text-sm cursor-pointer"
        >
          Enviar consulta por WhatsApp →
        </button>

        <div className="text-center">
          <a
            href={mailtoUrl}
            id="contact-send-email-btn"
            className="text-xs text-slate-400 hover:text-white underline underline-offset-4"
          >
            ¿Preferís correo? Enviar por Email →
          </a>
        </div>
      </form>
    </div>
  );
}

export default function ContactoPage() {
  const { catalog } = useMarketplace();
  const waClean = catalog.settings.whatsappNumber.replace(/\D/g, "");

  return (
    <main className="kameeh-hero-atmosphere min-h-screen bg-[#06090f] pb-24 pt-28 sm:pt-36">
      <div className="mx-auto max-w-[1160px] px-5 md:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="section-tag">CONTACTO DIRECTO</span>
          <h1 className="font-display-upper mt-3 text-4xl font-bold sm:text-6xl">
            <span className="text-white">TRABAJEMOS </span>
            <span className="text-slate-400">TU PRÓXIMO TEMA.</span>
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-400">
            <a
              href={`mailto:${catalog.settings.contactEmail}`}
              className="hover:text-[#7dd3fc] transition"
            >
              {catalog.settings.contactEmail}
            </a>
            <span className="hidden sm:inline-block h-3.5 w-[1px] bg-slate-700" />
            <a
              href={`https://wa.me/${waClean}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#7dd3fc] transition"
            >
              WhatsApp Estudio
            </a>
            <span className="hidden sm:inline-block h-3.5 w-[1px] bg-slate-700" />
            <a
              href={catalog.settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#7dd3fc] transition"
            >
              Instagram: @kameeh_
            </a>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="mx-auto mt-10 max-w-[660px] kmh-card p-8 text-center text-sm text-slate-400">
              Cargando formulario...
            </div>
          }
        >
          <ContactIntakeForm />
        </Suspense>

        <section className="mt-24">
          <div className="text-center mb-12">
            <span className="section-tag">DUDAS FRECUENTES</span>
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