import React, { useEffect } from "react";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { formatMXN, getCartTotals } from "../utils/atelier";

interface CartDrawerProps {
  open: boolean;
  cart: Record<string, number>;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToOrder: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  cart,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToOrder,
}) => {
  const { items, count, subtotal } = getCartTotals(cart);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Tu bolsa de compras"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[var(--noir)] text-[var(--ivory)] border-l border-[#33302b]">
        <div className="flex items-center justify-between border-b border-[#33302b] px-6 py-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#a59d92]">
              Tu selección
            </p>
            <h2 className="font-serif-editorial text-2xl italic text-[var(--ivory)]">
              Tu bolsa <span className="tabular-nums">({count})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar bolsa"
            className="inline-flex h-10 w-10 items-center justify-center border border-[#33302b] text-[var(--ivory)] hover:border-[var(--ivory)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="py-12 text-center">
              <ShoppingBag className="mx-auto w-8 h-8 text-[#a59d92]" strokeWidth={1.2} aria-hidden="true" />
              <p className="mt-4 font-serif-editorial text-xl italic text-[var(--ivory)]">
                Aún no agregas ninguna pieza
              </p>
              <p className="mt-2 text-sm text-[#a59d92]">
                Explora la colección floral o Casa de lujo, o diseña tu arreglo a la medida.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#33302b]">
              {items.map(({ product, quantity, lineTotal }) => (
                <li key={product.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-serif-editorial text-lg italic text-[var(--ivory)] truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#a59d92] tabular-nums">
                      {formatMXN(product.price)} c/u
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, -1)}
                      aria-label={`Quitar uno de ${product.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#33302b] text-[var(--ivory)] hover:border-[var(--ivory)] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="min-w-[20px] text-center text-sm font-medium tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, 1)}
                      aria-label={`Agregar uno de ${product.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#33302b] text-[var(--ivory)] hover:border-[var(--ivory)] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-2">
                    <span className="text-sm font-medium tabular-nums">
                      {formatMXN(lineTotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`Eliminar ${product.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center text-[#a59d92] hover:text-[#e08391] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#33302b] px-6 py-5 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-[0.18em] text-[#a59d92]">Subtotal</span>
              <span className="font-serif-editorial text-3xl italic text-[var(--ivory)] tabular-nums">
                {formatMXN(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#a59d92]">
              El envío a domicilio se confirma según tu colonia al enviar el pedido por WhatsApp.
            </p>
            <button
              type="button"
              onClick={onProceedToOrder}
              className="w-full min-h-[48px] bg-[var(--ivory)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--noir)] hover:bg-[#e08391] hover:text-white transition-colors cursor-pointer"
            >
              Continuar con mi encargo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
