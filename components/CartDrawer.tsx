"use client";

import React, { useMemo, useState } from "react";
import { useMarketplace } from "./MarketplaceProvider";

type GatewayChoice =
  | "Mercado Pago"
  | "PayPal"
  | "Transferencia SPEI México (CLABE)";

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
  const [selectedGateway, setSelectedGateway] =
    useState<GatewayChoice | null>(null);
  const [orderCode, setOrderCode] = useState<string>("");

  const mxClabe = catalog.settings.mexicoClabe;
  const hasMexicoClabe = Boolean(
    mxClabe && mxClabe.enabled !== false && mxClabe.clabe?.trim()
  );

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

  const handleSelectMexicoClabe = () => {
    ensureOrderCode();
    setSelectedGateway("Transferencia SPEI México (CLABE)");
  };

  const activeCode = orderCode || "KMH-PEDIDO";
  const gatewayLabel =
    selectedGateway || "Mercado Pago / PayPal / CLABE México";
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
      className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCart();
      }}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-l border-white/12 bg-[#0b0b0b] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <span className="section-dash mb-2" />
            <h2 className="font-display-upper text-xl font-black text-white">
              TU CARRITO{" "}
              <span className="text-white/45">({resolvedCart.length})</span>
            </h2>
          </div>
          <button
            type="button"
            id="close-cart-drawer-btn"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1e1e1e] border border-white/15 text-white/60 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Promo Progress Banner */}
        {promoProgressText && (
          <div className="border-b border-[#c2021f]/40 bg-[#1c090c] px-6 py-3 text-xs text-white">
            <span className="font-bold text-[#ff3b56]">★ </span>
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
              <p className="mt-2 text-sm text-white/50">
                Dale play al catálogo, elegí tu licencia y aprovechá la promo{" "}
                {catalog.promo.buyCount}+{catalog.promo.freeCount} gratis.
              </p>
            </div>
          ) : (
            <>
              {/* Item List */}
              <div className="space-y-3">
                {resolvedCart.map((line) => (
                  <div
                    key={line.beat.id}
                    className="flex items-center gap-3.5 rounded-[12px] bg-[#141414] border border-white/10 p-3"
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
                      <p className="text-xs text-white/50">
                        {line.license.name} · {line.beat.bpm} BPM
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        {line.isFree ? (
                          <>
                            <span className="text-xs line-through text-white/35">
                              ${line.unitPrice}
                            </span>
                            <span className="rounded bg-[#c2021f] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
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
                      className="rounded-[8px] p-2 text-xs text-white/40 hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              {/* Buyer Delivery Info */}
              <div className="rounded-[12px] bg-[#141414] border border-white/10 p-4 space-y-3">
                <span className="mono-label block text-white/55">
                  DATOS PARA RECIBIR TUS ARCHIVOS
                </span>
                <input
                  type="text"
                  id="cart-buyer-name"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Tu nombre o nombre artístico"
                  className="w-full rounded-[8px] bg-[#1e1e1e] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
                />
                <input
                  type="email"
                  id="cart-buyer-email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="Email de entrega (WAV / MP3 / Stems)"
                  className="w-full rounded-[8px] bg-[#1e1e1e] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
                />
                <input
                  type="text"
                  id="cart-buyer-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Nota opcional"
                  className="w-full rounded-[8px] bg-[#1e1e1e] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
                />
              </div>

              {/* Totals */}
              <div className="rounded-[12px] bg-[#141414] border border-white/10 p-4 space-y-2 text-sm">
                <div className="flex justify-between text-white/55">
                  <span>Subtotal</span>
                  <span>
                    ${subtotal} {catalog.settings.currencyLabel}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#ff3b56] font-medium">
                    <span>
                      Descuento Promo ({catalog.promo.buyCount}+
                      {catalog.promo.freeCount})
                    </span>
                    <span>
                      -${discountAmount} {catalog.settings.currencyLabel}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-white/10 pt-2.5 text-base font-bold text-white">
                  <span>Total a abonar</span>
                  <span>
                    ${total} {catalog.settings.currencyLabel}
                  </span>
                </div>
              </div>

              {/* Step 1: Payment Methods (Argentina MP + PayPal + México CLABE) */}
              <div className="space-y-2.5">
                <span className="mono-label block text-white/55">
                  PASO 1 · ELEGÍ TU MÉTODO DE PAGO
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    id="checkout-mercadopago-btn"
                    onClick={() => handleOpenGateway("Mercado Pago")}
                    className={`rounded-[10px] px-4 py-3 text-xs sm:text-sm font-bold transition cursor-pointer border ${
                      selectedGateway === "Mercado Pago"
                        ? "bg-white text-black border-white"
                        : "bg-[#1e1e1e] text-white border-white/15 hover:border-white/40"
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
                        ? "bg-white text-black border-white"
                        : "bg-[#1e1e1e] text-white border-white/15 hover:border-white/40"
                    }`}
                  >
                    PayPal (${total}) ↗
                  </button>
                </div>

                {hasMexicoClabe && mxClabe && (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      id="checkout-mexico-clabe-btn"
                      onClick={handleSelectMexicoClabe}
                      className={`w-full rounded-[10px] px-4 py-3 text-xs sm:text-sm font-bold transition cursor-pointer border ${
                        selectedGateway === "Transferencia SPEI México (CLABE)"
                          ? "bg-white text-black border-white"
                          : "bg-[#1e1e1e] text-white border-white/15 hover:border-white/40"
                      }`}
                    >
                      México · Transferencia SPEI (CLABE)
                    </button>

                    {selectedGateway ===
                      "Transferencia SPEI México (CLABE)" && (
                      <div className="rounded-[12px] bg-[#141414] border border-[#c2021f]/50 p-4 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="mono-label text-[10px] text-[#ff3b56]">
                            DATOS SPEI · MÉXICO
                          </span>
                          <span className="font-mono text-[11px] text-white/55">
                            Concepto: {activeCode}
                          </span>
                        </div>

                        <div className="space-y-1 text-white/80">
                          <p>
                            <span className="text-white/45">Banco:</span>{" "}
                            <strong className="text-white">
                              {mxClabe.bankName}
                            </strong>
                          </p>
                          <p>
                            <span className="text-white/45">Beneficiario:</span>{" "}
                            <strong className="text-white">
                              {mxClabe.beneficiary}
                            </strong>
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 rounded-[8px] bg-[#0b0b0b] border border-white/12 px-3 py-2.5">
                          <code className="font-mono text-xs sm:text-sm font-bold tracking-wider text-white select-all">
                            {mxClabe.clabe}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(mxClabe.clabe);
                              showToast("CLABE copiada al portapapeles");
                            }}
                            className="rounded-full bg-[#c2021f] px-3 py-1 text-[11px] font-bold text-white hover:brightness-110 cursor-pointer shrink-0"
                          >
                            Copiar CLABE
                          </button>
                        </div>

                        <p className="text-[11px] text-white/45 leading-relaxed">
                          Transferí el equivalente a{" "}
                          <strong className="text-white">${total} USD</strong>{" "}
                          en MXN y confirmá tu pedido abajo con el comprobante
                          por WhatsApp o Email.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Step 2: Send Order Detail via WhatsApp or Email */}
              <div className="space-y-2.5 pt-1">
                <span className="mono-label block text-white/55">
                  PASO 2 · ENVIÁ TU ORDEN PARA RECIBIR ARCHIVOS
                </span>
                <a
                  id="checkout-whatsapp-confirm-btn"
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => ensureOrderCode()}
                  className="btn-crimson flex w-full items-center justify-center gap-2 py-3.5 text-sm"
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
                  className="text-xs text-white/35 hover:text-white/70 underline underline-offset-4 cursor-pointer"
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
