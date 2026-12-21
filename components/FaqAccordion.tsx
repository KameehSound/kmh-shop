"use client";

import React, { useState } from "react";

export interface FaqEntry {
  leadWhite: string;
  restMuted: string;
  answer: string;
}

const DEFAULT_FAQS: FaqEntry[] = [
  {
    leadWhite: "¿CÓMO FUNCIONAN",
    restMuted: "LAS LICENCIAS DEL MARKETPLACE?",
    answer:
      "Cada beat cuenta con 4 opciones: MP3 Lease ($24), WAV Studio Lease ($39, ideal para grabar), Trackouts / Stems ($79, todas las pistas por separado para mezclar a fondo) y Derechos Exclusivos ($240+, donde el beat se retira de la tienda para siempre). Todas se entregan sin marcas de voz.",
  },
  {
    leadWhite: "¿CÓMO SE APLICA",
    restMuted: "LA PROMO 2+1 GRATIS?",
    answer:
      "Es 100% automática: al agregar cualquier combinación de 3 licencias Lease (MP3, WAV o Stems) al carrito, el sistema bonifica automáticamente al 100% la de menor valor.",
  },
  {
    leadWhite: "¿QUÉ MÉTODOS DE PAGO",
    restMuted: "ACEPTAS Y CÓMO RECIBO LOS ARCHIVOS?",
    answer:
      "Podés abonar desde Argentina mediante Mercado Pago, desde México por Transferencia SPEI (CLABE) o desde cualquier país vía PayPal. El carrito genera tu código de orden con el detalle exacto para enviarlo en un clic a mi WhatsApp o Email y recibir tus archivos + licencia de inmediato.",
  },
  {
    leadWhite: "¿TRABAJAS CON",
    restMuted: "ARTISTAS INDEPENDIENTES?",
    answer:
      "Sí, trabajo tanto con artistas independientes que están lanzando sus primeros sencillos como con proyectos consolidados. El objetivo siempre es que tu canción compita al máximo estándar en Spotify, Apple Music y YouTube.",
  },
  {
    leadWhite: "¿OFRECES REVISIONES",
    restMuted: "EN MEZCLA, MASTER Y BEATS A MEDIDA?",
    answer:
      "Sí. Todos los servicios de estudio (Mix & Master y Beat Personalizado) incluyen rondas de revisión para ajustar balances, efectos o arreglos hasta que estés 100% conforme con el resultado.",
  },
  {
    leadWhite: "¿CUÁNTO TIEMPO TOMA",
    restMuted: "ENTREGAR UNA MEZCLA O PRODUCCIÓN?",
    answer:
      "Los beats del Marketplace se entregan tras confirmar tu orden. Para servicios de Mix & Master o Beats Personalizados, la primera versión suele estar lista entre 3 y 5 días hábiles según la complejidad del proyecto.",
  },
];

export function FaqAccordion({ items = DEFAULT_FAQS }: { items?: FaqEntry[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-[640px] space-y-3">
      {items.map((faq, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={idx} className="crivas-card overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left cursor-pointer"
            >
              <h3 className="font-display-upper text-sm sm:text-base font-bold tracking-tight">
                <span className="text-white">{faq.leadWhite} </span>
                <span className="text-white/48">{faq.restMuted}</span>
              </h3>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#2e2e2e]/60 text-base font-medium text-white transition">
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen && (
              <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 text-sm leading-relaxed text-white/55">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
