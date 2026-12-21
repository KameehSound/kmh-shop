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
      className="fixed inset-0 z-50 flex justify-end bg-[#04070d]/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCart();
      }}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#080d18] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-5">
          <div>
            <span className="section-dash mb-2" />
            <h2 className="font-display-upper text-xl font-bold text-white">
              TU CARRITO{" "}
              <span className="text-slate-400">({resolvedCart.length})</span>
            </h2>
          </div>
          <button
            type="button"
            id="close-cart-drawer-btn"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Promo Progress Banner */}
        {promoProgressText && (
          <div className="border-b border-[#2563eb]/40 bg-[#0d1b36] px-6 py-3 text-xs text-slate-100">
            <span className="font-bold text-[#38bdf8]">★ </span>
            {promoProgressText}
          </div>
        )}

        {/* Cart Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {resolvedCart.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display-upper text-lg font-bold text-white">
                CARRITO VACÍO
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Escuchá los sectores Urbano o Rock &amp; Indie, elegí tu licencia
                y aprovechá la promo {catalog.promo.buyCount}+
                {catalog.promo.freeCount} gratis.
              </p>
            </div>
          ) : (
            <>
              {/* Item List */}
              <div className="space-y-3">
                {resolvedCart.map((line) => (
                  <div
                    key={line.beat.id}
                    className="flex items-center gap-3.5 rounded-[12px] bg-[#0f1728] border border-slate-800 p-3"
                  >
                    <img
                      src={line.beat.coverUrl}
                      alt={line.beat.title}
                      className="h-14 w-14 shrink-0 rounded-[8px] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display-upper truncate text-sm font-bold text-white">
                        {line.beat.title}
                      </p>
                      <p className="text-xs text-slate-400">
                        {line.license.name} · {line.beat.bpm} BPM
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        {line.isFree ? (
                          <>
                            <span className="text-xs line-through text-slate-500">
                              ${line.unitPrice}
                            </span>
                            <span className="rounded bg-[#2563eb] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                              GRATIS (PROMO)
                            </span>
                          </>
                        ) : (
                          <span className="text-sm font-bold text-white">
                            ${line.finalPrice} {catalog.settings.currencyLabel}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(line.beat.id)}
                      aria-label={`Quitar ${line.beat.title}`}
                      className="rounded-[8px] p-2 text-xs text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              {/* Buyer Delivery Info */}
              <div className="rounded-[12px] bg-[#0f1728] border border-slate-800 p-4 space-y-3">
                <span className="mono-label block text-slate-400">
                  DATOS PARA RECIBIR TUS ARCHIVOS
                </span>
                <input
                  type="text"
                  id="cart-buyer-name"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Tu nombre o proyecto artístico"
                  className="w-full rounded-[8px] bg-[#151f32] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                />
                <input
                  type="email"
                  id="cart-buyer-email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="Email de entrega (WAV / MP3 / Stems)"
                  className="w-full rounded-[8px] bg-[#151f32] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                />
                <input
                  type="text"
                  id="cart-buyer-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Nota opcional"
                  className="w-full rounded-[8px] bg-[#151f32] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                />
              </div>

              {/* Totals */}
              <div className="rounded-[12px] bg-[#0f1728] border border-slate-800 p-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span>
                    ${subtotal} {catalog.settings.currencyLabel}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#7dd3fc] font-medium">
                    <span>
                      Descuento Promo ({catalog.promo.buyCount}+
                      {catalog.promo.freeCount})
                    </span>
                    <span>
                      -${discountAmount} {catalog.settings.currencyLabel}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-800 pt-2.5 text-base font-bold text-white">
                  <span>Total a abonar</span>
                  <span>
                    ${total} {catalog.settings.currencyLabel}
                  </span>
                </div>
              </div>

              {/* Step 1: Payment Links */}
              <div className="space-y-2.5">
                <span className="mono-label block text-slate-400">
                  PASO 1 · ELEGÍ TU MÉTODO DE PAGO
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    id="checkout-mercadopago-btn"
                    onClick={() => handleOpenGateway("Mercado Pago")}
                    className={`rounded-[10px] px-4 py-3 text-xs sm:text-sm font-bold transition cursor-pointer border ${
                      selectedGateway === "Mercado Pago"
                        ? "bg-white text-[#06090f] border-white"
                        : "bg-[#151f32] text-white border-slate-700 hover:border-[#38bdf8]"
                    }`}
                  >
                    Mercado Pago ↗
                  </button>
                  <button
                    type="button"
                    id="checkout-paypal-btn"
                    onClick={() => handleOpenGateway("PayPal")}
                    className={`rounded-[10px] px-4 py-3 text-xs sm:text-sm font-bold transition cursor-pointer border ${
                      selectedGateway === "PayPal"
                        ? "bg-white text-[#06090f] border-white"
                        : "bg-[#151f32] text-white border-slate-700 hover:border-[#38bdf8]"
                    }`}
                  >
                    PayPal (${total}) ↗
                  </button>
                </div>
              </div>

              {/* Step 2: Send Order Detail via WhatsApp or Email */}
              <div className="space-y-2.5 pt-1">
                <span className="mono-label block text-slate-400">
                  PASO 2 · ENVIÁ TU ORDEN PARA RECIBIR ARCHIVOS
                </span>
                <a
                  id="checkout-whatsapp-confirm-btn"
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => ensureOrderCode()}
                  className="btn-cobalt flex w-full items-center justify-center gap-2 py-3.5 text-sm"
                >
                  <span>Confirmar pedido por WhatsApp</span>
                  <span>→</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    id="checkout-email-confirm-btn"
                    href={mailtoHref}
                    onClick={() => ensureOrderCode()}
                    className="btn-outline-pill flex items-center justify-center py-2.5 text-xs font-medium"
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
                      showToast("Resumen del pedido copiado");
                    }}
                    className="btn-outline-pill py-2.5 text-xs font-medium cursor-pointer"
                  >
                    Copiar resumen
                  </button>
                </div>
              </div>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-slate-500 hover:text-slate-300 underline underline-offset-4 cursor-pointer"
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
