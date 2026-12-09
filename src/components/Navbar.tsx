import React from "react";
import { ShoppingBag } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ cartCount, onOpenCart }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-8 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Single text wordmark */}
        <a
          href="#inicio"
          className="font-serif-editorial text-2xl italic tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-4"
        >
          Muscari Decor
        </a>

        {/* Zone 2: 5 concise single-line links */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-6 lg:gap-8">
          {[
            { href: "#prueba", label: "Propuesta IA" },
            { href: "#disena", label: "Diseña" },
            { href: "#tienda", label: "Colección" },
            { href: "#lujo", label: "Casa de lujo" },
            { href: "#pedido", label: "Encargo" },
            { href: "#drive", label: "Drive" },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--ink)]/80 hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[var(--accent)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action button */}
        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Abrir bolsa de compras, ${cartCount} artículos`}
          className="inline-flex items-center gap-2 border border-[var(--ink)] bg-transparent px-4 py-2 min-h-[42px] text-xs font-medium uppercase tracking-[0.16em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          <span>Bolsa</span>
          <span className="tabular-nums font-semibold" data-testid="nav-cart-count">
            ({cartCount})
          </span>
        </button>
      </div>
    </header>
  );
};
