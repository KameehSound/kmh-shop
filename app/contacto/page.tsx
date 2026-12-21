"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMarketplace } from "@/components/MarketplaceProvider";
import { FaqAccordion } from "@/components/FaqAccordion";

const SERVICE_OPTIONS = [
  "Mezcla & Mastering",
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
    <div className="mx-auto mt-10 max-w-[640px]">
      <form
        onSubmit={handleSubmitWhatsApp}
        className="crivas-card p-6 sm:p-9 space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-xs font-medium text-white/75 mb-2"
            >
              Nombre / Artista *
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
              className="w-full rounded-[8px] bg-[#1e1e1e] border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-medium text-white/75 mb-2"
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
              className="w-full rounded-[8px] bg-[#1e1e1e] border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-type"
              className="block text-xs font-medium text-white/75 mb-2"
            >
              Servicio de interés *
            </label>
            <select
              id="contact-type"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="w-full rounded-[8px] bg-[#1e1e1e] border border-white/10 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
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
              className="block text-xs font-medium text-white/75 mb-2"
            >
              Título de la canción / proyecto
            </label>
            <input
              id="contact-title"
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="Ej. Single / EP 4 tracks"
              className="w-full rounded-[8px] bg-[#1e1e1e] border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-xs font-medium text-white/75 mb-2"
          >
            Cuéntame de tu proyecto *
          </label>
          <textarea
            id="contact-message"
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Referencias sonoras, cantidad de pistas o fecha objetivo de lanzamiento..."
            className="w-full rounded-[8px] bg-[#1e1e1e] border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          id="contact-send-whatsapp-btn"
          className="btn-crimson w-full py-3.5 text-sm cursor-pointer"
        >
          Enviar mensaje por WhatsApp
        </button>

        <div className="text-center">
          <a
            href={mailtoUrl}
            id="contact-send-email-btn"
            className="text-xs text-white/50 hover:text-white underline underline-offset-4"
          >
            ¿Preferís correo? Enviar consulta por Email →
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
    <main className="stage-spotlight-hero min-h-screen bg-black pb-24 pt-28 sm:pt-36">
      <div className="mx-auto max-w-[1120px] px-5 md:px-8">
        {/* Centered Header + Inline Direct Channels (exact Crivas /contact layout) */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="section-dash" />
          <h1 className="font-display-upper mt-4 text-4xl font-black sm:text-6xl">
            <span className="text-white">PONGÁMONOS </span>
            <span className="text-white/48">EN CONTACTO.</span>
          </h1>

          {/* Inline Channels separated by vertical hairlines */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-white/65">
            <a
              href={`mailto:${catalog.settings.contactEmail}`}
              className="hover:text-white transition"
            >
              {catalog.settings.contactEmail}
            </a>
            <span className="hidden sm:inline-block h-3.5 w-[1px] bg-white/20" />
            <a
              href={`https://wa.me/${waClean}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
            >
              WhatsApp Directo
            </a>
            <span className="hidden sm:inline-block h-3.5 w-[1px] bg-white/20" />
            <a
              href={catalog.settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
            >
              Instagram: @kameeh_
            </a>
          </div>
        </div>

        {/* Centered #141414 Intake Card */}
        <Suspense
          fallback={
            <div className="mx-auto mt-10 max-w-[640px] crivas-card p-8 text-center text-sm text-white/50">
              Cargando formulario...
            </div>
          }
        >
          <ContactIntakeForm />
        </Suspense>

        {/* Reusable FAQ Accordion below intake form */}
        <section className="mt-24">
          <div className="text-center mb-12">
            <span className="section-dash" />
            <h2 className="font-display-upper mt-4 text-3xl font-bold sm:text-4xl">
              <span className="text-white">¿TIENES </span>
              <span className="text-white/48">PREGUNTAS?</span>
            </h2>
          </div>
          <FaqAccordion />
        </section>
      </div>
    </main>
  );
}