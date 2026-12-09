import React, { useMemo, useState } from "react";
import { X, Plus, Check } from "lucide-react";
import { CatalogProduct, FLORAL_PRODUCTS, LUXURY_PRODUCTS } from "../data/catalog";
import { formatMXN } from "../utils/atelier";
import { ArrangementSvg, DecoObjectSvg } from "./BotanicalArt";

interface ProductCatalogProps {
  onAddToCart: (productId: string) => void;
}

function ProductVisual({
  product,
  className = "w-full h-auto block",
}: {
  product: CatalogProduct;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (product.image && !imgError) {
    return (
      <img
        src={product.image}
        alt={product.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-full w-full object-cover"
      />
    );
  }

  if (product.section === "flores") {
    return (
      <ArrangementSvg
        colors={product.colors}
        vaseColor={product.vaseColor}
        tall={product.tall}
        className={className}
        animate={false}
      />
    );
  }

  return <DecoObjectSvg kind={product.decoKind} colors={product.colors} className={className} />;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({ onAddToCart }) => {
  const [luxuryCategory, setLuxuryCategory] = useState("Todo");
  const [addedId, setAddedId] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null);

  const luxuryCategories = useMemo(
    () => ["Todo", ...Array.from(new Set(LUXURY_PRODUCTS.map((p) => p.category)))],
    []
  );

  const filteredLuxury = useMemo(
    () =>
      luxuryCategory === "Todo"
        ? LUXURY_PRODUCTS
        : LUXURY_PRODUCTS.filter((p) => p.category === luxuryCategory),
    [luxuryCategory]
  );

  const handleQuickAdd = (id: string) => {
    onAddToCart(id);
    setAddedId(id);
    window.setTimeout(() => {
      setAddedId((curr) => (curr === id ? null : curr));
    }, 1200);
  };

  return (
    <>
      {/* Colección Floral */}
      <section id="tienda" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1240px]">
          <p className="mb-3 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--ink)]">
            <span className="inline-block h-px w-10 bg-[var(--ink)]" aria-hidden="true" />
            La colección
          </p>
          <h2 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl leading-[0.98] text-[var(--ink)]">
            La colección de flores
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--soft)] max-w-[56ch]">
            Arreglos listos para encargar a domicilio. Catálogo base preparado para tus fotografías
            y descripciones finales en muscari.mx.
          </p>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-11">
            {FLORAL_PRODUCTS.map((product) => {
              const isAdded = addedId === product.id;
              return (
                <article key={product.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    aria-label={`Ver detalles de ${product.name}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--blush)] p-6 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  >
                    <div className="h-full w-full flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
                      <ProductVisual product={product} className="max-h-full w-auto block" />
                    </div>
                  </button>

                  <div className="pt-4 flex flex-col flex-1">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                      {product.category} · {product.dimensions}
                    </p>
                    <h3 className="mt-1.5 font-serif-editorial text-2xl leading-snug text-[var(--ink)]">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="text-left hover:text-[var(--accent)] transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </h3>
                    <p className="mt-2 text-sm text-[var(--soft)] leading-relaxed flex-1">
                      {product.description}
                    </p>

                    <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between gap-3">
                      <span className="text-base font-medium text-[var(--ink)] tabular-nums">
                        {formatMXN(product.price)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="min-h-[40px] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--soft)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                        >
                          Detalles
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product.id)}
                          aria-label={`Agregar ${product.name} a la bolsa`}
                          className="inline-flex items-center gap-1.5 min-h-[40px] bg-[var(--ink)] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg)] hover:bg-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>¡Agregado!</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Agregar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Casa de Lujo (Edición Nocturna) */}
      <section
        id="lujo"
        className="bg-[var(--noir)] text-[var(--ivory)] py-16 sm:py-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-[1240px]">
          <p className="mb-3 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--ivory)]">
            <span className="inline-block h-px w-10 bg-[var(--ivory)]" aria-hidden="true" />
            Objetos de deseo
          </p>
          <h2 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl leading-[0.98] text-[var(--ivory)]">
            Casa de lujo
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#b6aea2] max-w-[58ch]">
            Piezas curadas para vestir el entorno de tus flores: arte de gran formato, textiles
            táctiles, travertino, espejos y luminarias en tonos tierra, olivo y joya.
          </p>

          {/* Interactive category filter tabs */}
          <div
            className="mt-8 flex flex-wrap border-b border-[#33302b]"
            role="tablist"
            aria-label="Categorías de Casa de lujo"
          >
            {luxuryCategories.map((cat) => {
              const selected = cat === luxuryCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setLuxuryCategory(cat)}
                  className={`min-h-[44px] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? "border-[var(--ivory)] text-[var(--ivory)]"
                      : "border-transparent text-[#a59d92] hover:text-[var(--ivory)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div
            className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-11"
            data-testid="luxury-grid"
          >
            {filteredLuxury.map((product) => {
              const isAdded = addedId === product.id;
              return (
                <article key={product.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    aria-label={`Ver detalles de ${product.name}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#1d1b18] p-5 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#e08391]"
                  >
                    <div className="h-full w-full flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
                      <ProductVisual product={product} className="max-h-full w-auto block" />
                    </div>
                  </button>

                  <div className="pt-4 flex flex-col flex-1">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#a59d92]">
                      {product.category}
                    </p>
                    <h3 className="mt-1.5 font-serif-editorial text-2xl leading-snug text-[var(--ivory)]">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="text-left hover:text-[#e08391] transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </h3>
                    <p className="mt-2 text-sm text-[#b6aea2] leading-relaxed flex-1">
                      {product.description}
                    </p>

                    <div className="mt-4 pt-3 border-t border-[#33302b] flex items-center justify-between gap-3">
                      <span className="text-base font-medium text-[var(--ivory)] tabular-nums">
                        {formatMXN(product.price)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="min-h-[40px] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#a59d92] hover:text-[var(--ivory)] transition-colors cursor-pointer"
                        >
                          Detalles
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product.id)}
                          aria-label={`Agregar ${product.name} a la bolsa`}
                          className="inline-flex items-center gap-1.5 min-h-[40px] bg-[var(--ivory)] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--noir)] hover:bg-[#e08391] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>¡Agregado!</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Agregar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Product Quick-View Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProduct(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setSelectedProduct(null);
          }}
        >
          <div className="relative w-full max-w-3xl bg-[var(--paper)] text-[var(--ink)] border border-[var(--line)] grid grid-cols-1 md:grid-cols-2 overflow-hidden">
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              aria-label="Cerrar detalle de producto"
              className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center bg-[var(--paper)]/90 text-[var(--ink)] border border-[var(--line)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div
              className={`flex items-center justify-center p-8 min-h-[260px] ${
                selectedProduct.section === "lujo" ? "bg-[#1d1b18]" : "bg-[var(--blush)]"
              }`}
            >
              <ProductVisual product={selectedProduct} className="max-h-[280px] w-auto block" />
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--soft)]">
                  {selectedProduct.section === "flores" ? "Colección Floral" : "Casa de Lujo"} ·{" "}
                  {selectedProduct.category}
                </p>
                <h3
                  id="pdp-title"
                  className="mt-2 font-serif-editorial text-3xl leading-tight text-[var(--ink)]"
                >
                  {selectedProduct.name}
                </h3>
                <p className="mt-2 font-serif-editorial text-2xl italic text-[var(--ink)] tabular-nums">
                  {formatMXN(selectedProduct.price)}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[var(--ink)]/85">
                  {selectedProduct.description}
                </p>

                <dl className="mt-5 space-y-2 border-t border-[var(--line)] pt-4 text-xs">
                  <div>
                    <dt className="inline font-semibold uppercase tracking-[0.14em] text-[var(--soft)]">
                      Medidas:{" "}
                    </dt>
                    <dd className="inline text-[var(--ink)]">{selectedProduct.dimensions}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold uppercase tracking-[0.14em] text-[var(--soft)]">
                      Materiales:{" "}
                    </dt>
                    <dd className="inline text-[var(--ink)]">{selectedProduct.materials}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold uppercase tracking-[0.14em] text-[var(--soft)]">
                      Cuidado:{" "}
                    </dt>
                    <dd className="inline text-[var(--ink)]">{selectedProduct.care}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    handleQuickAdd(selectedProduct.id);
                    setSelectedProduct(null);
                  }}
                  className="flex-1 min-h-[46px] bg-[var(--ink)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] hover:bg-[var(--accent)] transition-colors cursor-pointer"
                >
                  Agregar a mi bolsa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
