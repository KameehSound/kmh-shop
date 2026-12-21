"use client";

import React, { useState } from "react";
import { useMarketplace } from "@/components/MarketplaceProvider";

export default function ContactoPage() {
  const { catalog } = useMarketplace();
  const waClean = catalog.settings.whatsappNumber.replace(/\D/g, "");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState("Licencia / Beat Exclusivo");
  const [message, setMessage] = useState("");

  const buildInquiryText = () => {
    return [
      `Hola Kameeh! Soy ${name.trim() || "un artista"}.`,
      `Motivo: ${projectType}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      "",
      message.trim() || "Me gustaría trabajar un proyecto musical con vos.",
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
    `${projectType} — ${name.trim() || "Consulta Web"}`
  )}&body=${encodeURIComponent(buildInquiryText())}`;

  return (
    <main className="mx-auto max-w-7xl px-6 pb-24 pt-32 md:px-8 md:pt-36">
      <div className="grid gap-10 lg:grid-cols-12 items-stretch">
        {/* Form Column */}
        <div className="lg:col-span-7">
          <span className="mono-label text-[#d4a853]">CONTACTO DIRECTO</span>
          <h1 className="display-heading mt-2 text-3xl font-bold text-[#f4efe6] sm:text-5xl">
            Hablemos de tu próximo lanzamiento
          </h1>
          <p className="mt-4 max-w-xl text-sm sm:text-base text-[#a8a196]">
            ¿Querés cerrar una licencia exclusiva, reservar mezcla y mastering o
            producir un EP desde cero? Mandame tu idea o referencia.
          </p>

          {/* Direct Channels */}
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${waClean}?text=${encodeURIComponent(
                "Hola Kameeh, quiero trabajar en un proyecto"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold rounded-full px-6 py-3 text-sm"
            >
              WhatsApp Directo ↗
            </a>
            <a
              href={catalog.settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-studio rounded-full px-6 py-3 text-sm font-medium"
            >
              Instagram @kameeh_ ↗
            </a>
          </div>

          {/* Interactive Contact Form */}
          <form
            onSubmit={handleSubmitWhatsApp}
            className="studio-panel mt-8 rounded-2xl p-6 sm:p-8 space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mono-label block text-[#a8a196] mb-2"
                >
                  NOMBRE / ARTISTA
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre artístico"
                  className="w-full rounded-xl bg-[#0c0c10] border border-[rgba(244,239,230,0.1)] px-4 py-3 text-sm text-[#f4efe6] placeholder:text-[#706a60] focus:border-[#d4a853] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mono-label block text-[#a8a196] mb-2"
                >
                  TU EMAIL
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="artista@email.com"
                  className="w-full rounded-xl bg-[#0c0c10] border border-[rgba(244,239,230,0.1)] px-4 py-3 text-sm text-[#f4efe6] placeholder:text-[#706a60] focus:border-[#d4a853] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-type"
                className="mono-label block text-[#a8a196] mb-2"
              >
                TIPO DE PROYECTO
              </label>
              <select
                id="contact-type"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                className="w-full rounded-xl bg-[#0c0c10] border border-[rgba(244,239,230,0.1)] px-4 py-3 text-sm text-[#f4efe6] focus:border-[#d4a853] focus:outline-none"
              >
                <option value="Licencia / Beat Exclusivo">
                  Oferta por Licencia Exclusiva
                </option>
                <option value="Mix & Master">Servicio de Mix & Master</option>
                <option value="Beat Personalizado">
                  Beat Personalizado desde cero
                </option>
                <option value="EP / Proyecto Completo">
                  Producción de EP / Proyecto Completo
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mono-label block text-[#a8a196] mb-2"
              >
                MENSAJE / REFERENCIAS
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Contame qué tenés en mente, links de referencia o fechas estimadas..."
                className="w-full rounded-xl bg-[#0c0c10] border border-[rgba(244,239,230,0.1)] px-4 py-3 text-sm text-[#f4efe6] placeholder:text-[#706a60] focus:border-[#d4a853] focus:outline-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                id="contact-send-whatsapp-btn"
                className="btn-gold flex-1 rounded-full py-3.5 text-sm cursor-pointer"
              >
                Enviar consulta por WhatsApp →
              </button>
              <a
                href={mailtoUrl}
                id="contact-send-email-btn"
                className="btn-studio flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-medium"
              >
                Enviar por Email
              </a>
            </div>
          </form>
        </div>

        {/* Visual Showcase Card */}
        <div className="lg:col-span-5">
          <div className="studio-panel h-full min-h-[520px] overflow-hidden rounded-3xl p-3 flex flex-col">
            <div
              className="relative flex-1 overflow-hidden rounded-2xl bg-cover bg-right flex items-end p-8"
              style={{ backgroundImage: "url('/covers/kmh.png')" }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-black/40 to-black/10" />
              <div className="relative z-10">
                <span className="mono-label text-[#d4a853]">
                  KAMEEH SOUND DESIGN
                </span>
                <p className="display-heading mt-2 text-4xl font-bold text-[#f4efe6]">
                  Tu sonido.
                  <br />
                  Mi producción.
                </p>
                <p className="mt-3 text-xs text-[#a8a196]">
                  Tucumán, Argentina • Trabajando online con artistas de todo el
                  mundo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}