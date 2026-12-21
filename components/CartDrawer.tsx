"use client";

import React, { useMemo, useState } from "react";
import { useMarketplace } from "./MarketplaceProvider";

export function CartDrawer() {
  const {
    catalog,
    resolvedCart,
    subtotal,
    discountAmount,
    total,
    promoProgressText,
    isCartOpen,
    closeCart,
    removeFromCart,
    clearCart,
    showToast,
  } = useMarketplace();

  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedGateway, setSelectedGateway] = useState<
    "Mercado Pago" | "PayPal" | null
  >(null);
  const [orderCode, setOrderCode] = useState<string>("");

  const ensureOrderCode = () => {
    if (orderCode) return orderCode;
    const generated = `KMH-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderCode(generated);
    return generated;
  };

  const buildOrderSummary = useMemo(() => {
    return (code: string, gateway: string) => {
      const lines = resolvedCart.map(
        (item, idx) =>
          `${idx + 1}. ${item.beat.title} (${item.beat.bpm} BPM) — ${
            item.license.name
          }: ${
            item.isFree
              ? `GRATIS (Promo ${catalog.promo.buyCount}+${catalog.promo.freeCount})`
              : `$${item.finalPrice} ${catalog.settings.currencyLabel}`
          }`
      );

      const parts = [
        `Hola Kameeh! Te envío el resumen de mi pedido *#${code}*:`,
        "",
        ...lines,
        "",
        discountAmount > 0
          ? `Subtotal: $${subtotal} ${catalog.settings.currencyLabel}\nDescuento Promo: -$${discountAmount} ${catalog.settings.currencyLabel}`
          : null,
        `*TOTAL A ABONAR: $${total} ${catalog.settings.currencyLabel}*`,
        `Método de pago elegido: ${gateway}`,
        buyerName.trim() ? `Artista / Nombre: ${buyerName.trim()}` : null,
        buyerEmail.trim()
          ? `Email de entrega de archivos: ${buyerEmail.trim()}`
          : null,
        notes.trim() ? `Notas: ${notes.trim()}` : null,
        "",
        "Ya realicé / estoy realizando el pago para recibir mis archivos sin tags y la licencia.",
      ].filter(Boolean);

      return parts.join("\n");
    };
  }, [
    buyerEmail,
    buyerName,
    catalog.promo.buyCount,
    catalog.promo.freeCount,
    catalog.settings.currencyLabel,
    discountAmount,
    notes,
    resolvedCart,
    subtotal,
    total,
  ]);

  if (!isCartOpen) return null;

  const handleOpenGateway = (gateway: "Mercado Pago" | "PayPal") => {
    const code = ensureOrderCode();
    setSelectedGateway(gateway);

    let url =
      gateway === "Mercado Pago"
        ? catalog.settings.mercadoPagoUrl
        : catalog.settings.paypalUrl;

    if (
      gateway === "PayPal" &&
      url.includes("paypal.me/") &&
      total > 0 &&
      !/paypal\.me\/[^/]+\/\d+/.test(url)
    ) {
      url = `${url.replace(/\/$/, "")}/${total}`;
    }

    window.open(url, "_blank", "noopener,noreferrer");
    showToast(`Pasarela ${gateway} abierta para la orden #${code}`);
  };

  const activeCode = orderCode || "KMH-PEDIDO";
  const gatewayLabel = selectedGateway || "Mercado Pago / PayPal";
  const summaryText = buildOrderSummary(activeCode, gatewayLabel);

  const whatsappHref = `https://wa.me/${catalog.settings.whatsappNumber.replace(
    /\D/g,
    ""
  )}?text=${encodeURIComponent(summaryText)}`;

  const mailtoHref = `mailto:${
    catalog.settings.contactEmail
  }?subject=${encodeURIComponent(
    `Pedido de Beats #${activeCode} — KAMEEH`
  )}&body=${encodeURIComponent(summaryText)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCart();
      }}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-l border-[rgba(244,239,230,0.1)] bg-[#0e0e12] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[rgba(244,239,230,0.08)] px-6 py-5">
          <div>
            <span className="mono-label text-[#d4a853]">TU SELECCIÓN</span>
            <h2 className="text-xl font-bold text-[#f4efe6]">
              Carrito de Licencias ({resolvedCart.length})
            </h2>
          </div>
          <button
            type="button"
            id="close-cart-drawer-btn"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#18181f] border border-[rgba(244,239,230,0.1)] text-[#a8a196] hover:text-[#f4efe6] cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Promo Progress Banner */}
        {promoProgressText && (
          <div className="border-b border-[#d4a853]/25 bg-[#1b1812] px-6 py-3 text-xs text-[#f4efe6]">
            <span className="font-semibold text-[#d4a853]">★ </span>
            {promoProgressText}
          </div>
        )}

        {/* Cart Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {resolvedCart.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-medium text-[#f4efe6]">
                Tu carrito está vacío
              </p>
              <p className="mt-2 text-sm text-[#a8a196]">
                Escuchá el catálogo, elegí la licencia ideal para tu tema y
                aprovechá la promo {catalog.promo.buyCount}+
                {catalog.promo.freeCount}.
              </p>
            </div>
          ) : (
            <>
              {/* Item List */}
              <div className="space-y-3">
                {resolvedCart.map((line) => (
                  <div
                    key={line.beat.id}
                    className="flex items-center gap-3.5 rounded-xl bg-[#15151b] border border-[rgba(244,239,230,0.08)] p-3"
                  >
                    <img
                      src={line.beat.coverUrl}
                      alt={line.beat.title}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#f4efe6]">
                        {line.beat.title}
                      </p>
                      <p className="text-xs text-[#a8a196]">
                        {line.license.name} • {line.beat.bpm} BPM
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        {line.isFree ? (
                          <>
                            <span className="text-xs line-through text-[#706a60]">
                              ${line.unitPrice}
                            </span>
                            <span className="rounded bg-[#d4a853]/20 px-1.5 py-0.5 text-[11px] font-bold text-[#d4a853]">
                              GRATIS (PROMO)
                            </span>
                          </>
                        ) : (
                          <span className="text-sm font-bold text-[#d4a853]">
                            ${line.finalPrice} {catalog.settings.currencyLabel}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(line.beat.id)}
                      aria-label={`Quitar ${line.beat.title}`}
                      className="rounded-lg p-2 text-xs text-[#706a60] hover:bg-[rgba(244,239,230,0.06)] hover:text-[#f4efe6] cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              {/* Buyer Delivery Info */}
              <div className="studio-well rounded-xl p-4 space-y-3">
                <span className="mono-label block text-[#a8a196]">
                  DATOS PARA ENTREGA DE ARCHIVOS
                </span>
                <input
                  type="text"
                  id="cart-buyer-name"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Tu nombre o nombre artístico"
                  className="w-full rounded-lg bg-[#141419] border border-[rgba(244,239,230,0.1)] px-3.5 py-2.5 text-sm text-[#f4efe6] placeholder:text-[#706a60] focus:border-[#d4a853] focus:outline-none"
                />
                <input
                  type="email"
                  id="cart-buyer-email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="Email donde recibís los WAV/MP3/Stems"
                  className="w-full rounded-lg bg-[#141419] border border-[rgba(244,239,230,0.1)] px-3.5 py-2.5 text-sm text-[#f4efe6] placeholder:text-[#706a60] focus:border-[#d4a853] focus:outline-none"
                />
                <input
                  type="text"
                  id="cart-buyer-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Nota opcional (ej. necesito stems en 48kHz)"
                  className="w-full rounded-lg bg-[#141419] border border-[rgba(244,239,230,0.1)] px-3.5 py-2.5 text-sm text-[#f4efe6] placeholder:text-[#706a60] focus:border-[#d4a853] focus:outline-none"
                />
              </div>

              {/* Totals */}
              <div className="rounded-xl bg-[#141419] border border-[rgba(244,239,230,0.08)] p-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#a8a196]">
                  <span>Subtotal</span>
                  <span>
                    ${subtotal} {catalog.settings.currencyLabel}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#d4a853]">
                    <span>
                      Descuento Promo ({catalog.promo.buyCount}+
                      {catalog.promo.freeCount})
                    </span>
                    <span>
                      -${discountAmount} {catalog.settings.currencyLabel}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[rgba(244,239,230,0.08)] pt-2.5 text-base font-bold text-[#f4efe6]">
                  <span>Total a abonar</span>
                  <span className="text-[#d4a853]">
                    ${total} {catalog.settings.currencyLabel}
                  </span>
                </div>
              </div>

              {/* Step 1: Payment Links */}
              <div className="space-y-2.5">
                <span className="mono-label block text-[#a8a196]">
                  PASO 1 • ELEGÍ TU PASARELA DE PAGO
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    id="checkout-mercadopago-btn"
                    onClick={() => handleOpenGateway("Mercado Pago")}
                    className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold transition cursor-pointer border ${
                      selectedGateway === "Mercado Pago"
                        ? "bg-[#ffe600] text-[#0b0b0d] border-[#ffe600]"
                        : "bg-[#ffe600]/90 text-[#0b0b0d] border-transparent hover:bg-[#ffe600]"
                    }`}
                  >
                    Mercado Pago ↗
                  </button>
                  <button
                    type="button"
                    id="checkout-paypal-btn"
                    onClick={() => handleOpenGateway("PayPal")}
                    className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold transition cursor-pointer border ${
                      selectedGateway === "PayPal"
                        ? "bg-[#2563eb] text-white border-white/30"
                        : "bg-[#1d4ed8] text-white border-transparent hover:bg-[#2563eb]"
                    }`}
                  >
                    PayPal (${total}) ↗
                  </button>
                </div>
              </div>

              {/* Step 2: Send Order Detail via WhatsApp or Email */}
              <div className="space-y-2.5 pt-1">
                <span className="mono-label block text-[#a8a196]">
                  PASO 2 • ENVIÁ TU PEDIDO LISTO PARA ENTREGA
                </span>
                <a
                  id="checkout-whatsapp-confirm-btn"
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => ensureOrderCode()}
                  className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm"
                >
                  <span>Enviar pedido por WhatsApp</span>
                  <span>→</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    id="checkout-email-confirm-btn"
                    href={mailtoHref}
                    onClick={() => ensureOrderCode()}
                    className="btn-studio flex items-center justify-center rounded-xl px-3 py-2.5 text-xs font-medium"
                  >
                    Enviar por Email
                  </a>
                  <button
                    type="button"
                    id="checkout-copy-summary-btn"
                    onClick={() => {
                      const code = ensureOrderCode();
                      navigator.clipboard?.writeText(
                        buildOrderSummary(code, gatewayLabel)
                      );
                      showToast("Resumen del pedido copiado al portapapeles");
                    }}
                    className="btn-studio rounded-xl px-3 py-2.5 text-xs font-medium cursor-pointer"
                  >
                    Copiar resumen
                  </button>
                </div>
              </div>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-[#706a60] hover:text-[#a8a196] underline underline-offset-4 cursor-pointer"
                >
                  Vaciar carrito
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
