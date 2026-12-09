import React, { useMemo, useState } from "react";
import { Check, CloudUpload, Copy, Download, ExternalLink, Loader2, MessageCircle } from "lucide-react";
import { BRAND } from "../config/brand";
import {
  formatMXN,
  formatWhatsAppOrderText,
  getCartTotals,
  validateOrderInput,
} from "../utils/atelier";
import { renderDesignPreviewDataUrl } from "../utils/designImageRenderer";
import { uploadDataUrlToDrive } from "../services/googleDrive";
import { isSafeExternalUrl } from "../utils/driveHelpers";

interface OrderSectionProps {
  cart: Record<string, number>;
  prefilledStyle: string;
  prefilledSpace: string;
  onStyleChange: (value: string) => void;
  onSpaceChange: (value: string) => void;
  accessToken?: string | null;
  onRequestGoogleSignIn?: () => Promise<string | null>;
  onSavedToDrive?: () => void;
}

export const OrderSection: React.FC<OrderSectionProps> = ({
  cart,
  prefilledStyle,
  prefilledSpace,
  onStyleChange,
  onSpaceChange,
  accessToken,
  onRequestGoogleSignIn,
  onSavedToDrive,
}) => {
  const { minDate, defaultDate } = useMemo(() => {
    const today = new Date();
    const delivery = new Date(today);
    delivery.setDate(delivery.getDate() + 2);
    return {
      minDate: today.toISOString().slice(0, 10),
      defaultDate: delivery.toISOString().slice(0, 10),
    };
  }, []);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [size, setSize] = useState("Mediano (25 a 45 cm)");
  const [errorMsg, setErrorMsg] = useState("");
  const [receipt, setReceipt] = useState<{
    orderRef: string;
    message: string;
    waHref: string;
    imageUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [savingToDrive, setSavingToDrive] = useState(false);
  const [driveLink, setDriveLink] = useState<string | null>(null);
  const [driveError, setDriveError] = useState("");

  const { items, subtotal } = getCartTotals(cart);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateOrderInput({
      name,
      phone,
      address,
      date,
      space: prefilledSpace,
      size,
      styleNotes: prefilledStyle,
    });

    if (!validation.valid) {
      setErrorMsg(validation.error || "Revisa los campos requeridos.");
      setReceipt(null);
      return;
    }

    setErrorMsg("");
    const code = `MD-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const message = formatWhatsAppOrderText(
      code,
      {
        name,
        phone,
        address,
        date,
        space: prefilledSpace,
        size,
        styleNotes: prefilledStyle,
      },
      validation.digits,
      cart
    );
    const waHref = BRAND.whatsappNumber
      ? `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`
      : "";
    const firstCartProduct = items[0]?.product;
    const previewColors =
      firstCartProduct?.colors && firstCartProduct.colors.length > 0
        ? firstCartProduct.colors
        : ["#f28aa8", "#ffffff", "#7a1e2e", "#f7c6a3"];
    const trimmedNote = prefilledStyle.trim();
    const noteLine = trimmedNote
      ? `Nota: ${trimmedNote.length > 42 ? `${trimmedNote.slice(0, 42).trimEnd()}…` : trimmedNote}`
      : `Catálogo Muscari Decor`;
    const imageUrl = renderDesignPreviewDataUrl({
      title: firstCartProduct ? firstCartProduct.name : `Encargo ${code}`,
      subtitle: `${prefilledSpace} · ${size}`,
      palette: previewColors,
      vaseColor: firstCartProduct?.vaseColor ?? "#c97b5a",
      tall: Boolean(firstCartProduct?.tall) || /Grande|Extra/i.test(size),
      veiled: false,
      details: [
        `Cliente: ${name.trim()}`,
        `Entrega: ${address.trim()} · ${date}`,
        noteLine,
      ],
      priceLabel:
        subtotal > 0 ? `Subtotal tienda: ${formatMXN(subtotal)}` : "Cotización personalizada",
    });
    setDriveLink(null);
    setDriveError("");
    setReceipt({ orderRef: code, message, waHref, imageUrl });
  };

  const handleSaveReceiptToDrive = async () => {
    if (!receipt?.imageUrl) return;
    setDriveError("");
    setSavingToDrive(true);
    try {
      let token = accessToken ?? null;
      if (!token && onRequestGoogleSignIn) {
        token = await onRequestGoogleSignIn();
      }
      if (!token) {
        setSavingToDrive(false);
        return;
      }
      const saved = await uploadDataUrlToDrive(token, {
        filename: `muscari-decor-${receipt.orderRef.toLowerCase()}.png`,
        dataUrl: receipt.imageUrl,
        description: receipt.message,
        ensureMuscariFolder: true,
      });
      setDriveLink(isSafeExternalUrl(saved.webViewLink) ? saved.webViewLink ?? null : null);
      onSavedToDrive?.();
    } catch (err: unknown) {
      setDriveError(
        err instanceof Error ? err.message : "No se pudo guardar el encargo en Google Drive."
      );
    } finally {
      setSavingToDrive(false);
    }
  };

  const handleCopy = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="pedido" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[780px]">
        <p className="mb-3 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--ink)]">
          <span className="inline-block h-px w-10 bg-[var(--ink)]" aria-hidden="true" />
          El encargo
        </p>
        <h2 className="font-serif-editorial text-4xl sm:text-5xl leading-[0.98] text-[var(--ink)]">
          Pide tu arreglo o colección
        </h2>
        <p className="mt-3 text-base sm:text-lg text-[var(--soft)]">
          Completa tus datos y generamos tu resumen listo para enviarlo por WhatsApp. Si quieres
          adjuntar fotos de tu espacio, podrás enviarlas directo en el chat.
        </p>

        {items.length > 0 && (
          <div className="mt-6 border border-[var(--line)] bg-[var(--paper)] p-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
              Incluido en tu bolsa ({items.length} {items.length === 1 ? "producto" : "productos"})
            </p>
            <ul className="mt-2 divide-y divide-[var(--line)] text-sm">
              {items.map(({ product, quantity, lineTotal }) => (
                <li key={product.id} className="flex items-center justify-between py-2 gap-4">
                  <span>
                    {quantity} × {product.name}
                  </span>
                  <span className="font-medium tabular-nums">{formatMXN(lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-3 border-t border-[var(--ink)] flex items-center justify-between text-base font-medium">
              <span>Subtotal tienda</span>
              <span className="font-serif-editorial text-xl italic tabular-nums">
                {formatMXN(subtotal)}
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="block">
              <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                Nombre *
              </span>
              <input
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre completo"
                className="mt-1 w-full min-h-[46px] border-b border-[var(--ink)] bg-transparent py-2 text-base text-[var(--ink)] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                WhatsApp (10 dígitos) *
              </span>
              <input
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="55 1234 5678"
                className="mt-1 w-full min-h-[46px] border-b border-[var(--ink)] bg-transparent py-2 text-base text-[var(--ink)] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="block">
              <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                Colonia y ciudad *
              </span>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej. Del Valle, CDMX"
                className="mt-1 w-full min-h-[46px] border-b border-[var(--ink)] bg-transparent py-2 text-base text-[var(--ink)] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                Fecha de entrega *
              </span>
              <input
                type="date"
                required
                min={minDate}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full min-h-[46px] border-b border-[var(--ink)] bg-transparent py-2 text-base text-[var(--ink)] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="block">
              <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                Espacio
              </span>
              <select
                value={prefilledSpace}
                onChange={(e) => onSpaceChange(e.target.value)}
                className="mt-1 w-full min-h-[46px] border-b border-[var(--ink)] bg-transparent py-2 text-base text-[var(--ink)] focus:outline-none"
              >
                <option>Mesa del comedor</option>
                <option>Cocina</option>
                <option>Sala / mesa de centro</option>
                <option>Recibidor / entrada</option>
                <option>Recámara</option>
                <option>Baño</option>
                <option>Evento en casa</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                Tamaño
              </span>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="mt-1 w-full min-h-[46px] border-b border-[var(--ink)] bg-transparent py-2 text-base text-[var(--ink)] focus:outline-none"
              >
                <option>Chico (hasta 25 cm)</option>
                <option>Mediano (25 a 45 cm)</option>
                <option>Grande (45 a 70 cm)</option>
                <option>Extra grande / varias piezas</option>
              </select>
            </label>
          </div>

          <label className="block">
            <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
              Estilo, colores o ficha de diseño
            </span>
            <textarea
              id="order-style-notes"
              value={prefilledStyle}
              onChange={(e) => onStyleChange(e.target.value)}
              placeholder="Ej. tonos terracota y blanco, que dialogue con mis sillas de madera"
              className="mt-2 w-full min-h-[104px] border border-[var(--line)] bg-[var(--paper)] p-3 text-base text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
            />
          </label>

          {errorMsg && (
            <p className="text-sm font-medium text-[var(--accent)]" role="alert">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[50px] bg-[var(--ink)] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] hover:bg-[var(--accent)] transition-colors cursor-pointer"
          >
            Preparar mi pedido
          </button>
        </form>

        {receipt && (
          <div
            className="mt-8 border border-[var(--ink)] bg-[var(--paper)] p-6 sm:p-8"
            aria-live="polite"
            data-testid="order-receipt"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--accent)]">
              Referencia {receipt.orderRef}
            </p>
            <h3 className="mt-1 font-serif-editorial text-3xl italic text-[var(--ink)]">
              ¡Listo! Tu encargo está preparado
            </h3>
            <p className="mt-2 text-sm text-[var(--soft)]">
              Envíanos este resumen por WhatsApp para confirmar disponibilidad y horario de entrega.
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-5 items-start">
              {receipt.imageUrl && (
                <div className="border border-[var(--line)] bg-[var(--bg)] p-2">
                  <img
                    src={receipt.imageUrl}
                    alt={`Tarjeta visual del encargo ${receipt.orderRef}`}
                    data-testid="order-generated-image"
                    className="w-full h-auto block"
                  />
                </div>
              )}
              <pre className="whitespace-pre-wrap bg-[var(--blush)] p-4 text-sm leading-relaxed text-[var(--ink)] font-sans-ui">
                {receipt.message}
              </pre>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              {receipt.waHref ? (
                <a
                  href={receipt.waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[46px] bg-[var(--ink)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] hover:bg-[var(--accent)] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Enviar por WhatsApp</span>
                </a>
              ) : (
                <p className="self-center text-sm text-[var(--soft)]">
                  Configura VITE_WHATSAPP_NUMBER para enviar el pedido por WhatsApp.
                </p>
              )}

              {receipt.imageUrl && (
                <a
                  href={receipt.imageUrl}
                  download={`muscari-decor-${receipt.orderRef.toLowerCase()}.png`}
                  className="inline-flex items-center gap-2 min-h-[46px] border border-[var(--ink)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Descargar imagen</span>
                </a>
              )}

              {receipt.imageUrl && (
                <button
                  type="button"
                  onClick={handleSaveReceiptToDrive}
                  disabled={savingToDrive}
                  className="inline-flex items-center gap-2 min-h-[46px] border border-[var(--ink)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingToDrive ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Guardando…</span>
                    </>
                  ) : (
                    <>
                      <CloudUpload className="w-4 h-4" aria-hidden="true" />
                      <span>{driveLink ? "Guardado en Drive" : "Guardar en Drive"}</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 min-h-[46px] border border-[var(--ink)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copiar pedido</span>
                  </>
                )}
              </button>
            </div>
            {driveError && (
              <p className="mt-3 text-xs font-medium text-[var(--accent)]" role="alert">
                {driveError}
              </p>
            )}
            {driveLink && (
              <p className="mt-3 text-xs text-[var(--ink)]">
                Comprobante guardado en tu carpeta «Muscari Decor» de Google Drive.{" "}
                <a
                  href={driveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] underline"
                >
                  <span>Abrir archivo</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </p>
            )}
            <p className="mt-3 text-xs text-[var(--soft)]">
              WhatsApp oficial: {BRAND.whatsappDisplay}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
