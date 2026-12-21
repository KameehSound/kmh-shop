"use client";

import React, { useState } from "react";

export interface FaqEntry {
  leadWhite: string;
  restMuted: string;
  answer: string;
}

const DEFAULT_FAQS: FaqEntry[] = [
  {
    leadWhite: "¿POR QUÉ EL MARKETPLACE ESTÁ DIVIDIDO",
    restMuted: "EN URBANO Y ROCK & INDIE?",
    answer:
      "Cada proyecto tiene su propio universo sonoro. Si entrás a buscar instrumentales de Rock & Indie, el reproductor queda bloqueado exclusivamente en ese sector para que escuches guitarras y baterías orgánicas de corrido sin que salte un beat de Trap en el medio (y viceversa).",
  },
  {
    leadWhite: "¿CÓMO FUNCIONAN",
    restMuted: "LAS LICENCIAS DEL CATÁLOGO?",
    answer:
      "Cada instrumental ofrece 4 niveles: MP3 Lease ($24), WAV Studio Lease ($39, ideal para grabar voces), Trackouts / Stems ($79, todas las pistas separadas para mezclar a fondo) y Derechos Exclusivos ($240+, donde el beat se retira de la tienda para siempre). Todo se entrega sin marcas de voz.",
  },
  {
    leadWhite: "¿CÓMO SE APLICA",
    restMuted: "LA PROMO 2+1 GRATIS?",
    answer:
      "Es 100% automática: al sumar cualquier combinación de 3 licencias Lease (MP3, WAV o Stems) al carrito, el sistema bonifica al 100% la de menor valor.",
  },
  {
    leadWhite: "¿CÓMO PAGO",
    restMuted: "Y CÓMO RECIBO MIS ARCHIVOS?",
    answer:
      "Podés abonar en pesos desde Argentina por Mercado Pago o en USD desde cualquier país vía PayPal. El carrito arma tu código de orden listo para enviarlo en un clic a mi WhatsApp o Email y recibir los archivos de alta calidad al instante.",
  },
  {
    leadWhite: "¿HACÉS INSTRUMENTALES A MEDIDA",
    restMuted: "TANTO DE ROCK INDIE COMO DE TRAP?",
    answer:
      "Sí. Produzco desde cero tanto instrumentales orgánicos de Indie Rock, Alt Rock o Post-Punk como beats de Trap, Drill o R&B guiados por tus referencias, tempo y tono vocal, con exclusividad 1 de 1.",
  },
  {
    leadWhite: "¿CUÁNTO DEMORA",
    restMuted: "UNA MEZCLA, MASTER O PRODUCCIÓN?",
    answer:
      "Los beats de la tienda se entregan apenas confirmás tu orden. Para servicios de Mezcla & Mastering o Producción a medida, la primera mezcla suele estar lista entre 3 y 5 días hábiles, con revisiones incluidas.",
  },
];

export function FaqAccordion({ items = DEFAULT_FAQS }: { items?: FaqEntry[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-[700px] space-y-3">
      {items.map((faq, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={idx} className="kmh-card overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left cursor-pointer"
            >
              <h3 className="font-display-upper text-sm sm:text-base font-bold tracking-tight">
                <span className="text-white">{faq.leadWhite} </span>
                <span className="text-slate-400">{faq.restMuted}</span>
              </h3>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border text-base font-medium transition ${
                  isOpen
                    ? "bg-[#2563eb] border-[#38bdf8]/60 text-white"
                    : "bg-slate-900 border-slate-800 text-slate-300"
                }`}
              >
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen && (
              <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 text-sm leading-relaxed text-slate-300/85">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
