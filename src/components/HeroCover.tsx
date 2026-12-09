import React from "react";
import { BRAND } from "../config/brand";
import { HeroEditorialArt } from "./BotanicalArt";

export const HeroCover: React.FC = () => {
  return (
    <section id="inicio" className="border-b border-[var(--line)]">
      <div className="mx-auto max-w-[1240px] px-4 pt-5 pb-0 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[var(--ink)] pb-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--soft)]">
          <span>{BRAND.domain}</span>
          <span>{BRAND.editionLabel}</span>
          <span className="hidden sm:inline">{BRAND.locationTag}</span>
        </div>

        <div className="py-5 sm:py-7 text-center overflow-hidden">
          <div
            aria-hidden="true"
            className="font-serif-editorial text-[clamp(3.15rem,11vw,9.25rem)] leading-[0.88] tracking-[-0.025em] text-[var(--ink)] select-none"
          >
            <span>Muscari</span>{" "}
            <span className="italic font-normal text-[var(--accent)]">Decor</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 border-t border-[var(--ink)] pt-7 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,0.85fr)] lg:items-end">
          {/* Left story column */}
          <div className="pb-6 lg:pb-12">
            <p className="mb-4 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--ink)]">
              <span className="inline-block h-px w-10 bg-[var(--ink)]" aria-hidden="true" />
              Historia de portada
            </p>
            <h1 className="font-serif-editorial text-[clamp(2.25rem,4vw,3.65rem)] italic leading-[1.02] text-[var(--ink)]">
              La cereza del pastel para tu casa
            </h1>
            <p className="drop-cap mt-5 mb-7 text-base leading-relaxed text-[var(--ink)]/85 max-w-[44ch]">
              Mándanos una foto de tu comedor, tu cocina o tu sala. Diseñamos un arreglo que
              conversa con tus muebles y tus colores, lo armamos a mano y lo llevamos hasta tu puerta.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#prueba"
                className="inline-flex items-center justify-center min-h-[48px] bg-[var(--ink)] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] hover:bg-[var(--accent)] transition-colors whitespace-nowrap"
              >
                Subir foto de mi espacio
              </a>
              <a
                href="#tienda"
                className="inline-flex items-center justify-center min-h-[48px] border border-[var(--ink)] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors whitespace-nowrap"
              >
                Ver colección
              </a>
            </div>
          </div>

          {/* Center botanical editorial visual */}
          <div className="order-first md:order-none mx-auto w-full max-w-[440px] lg:max-w-none">
            <HeroEditorialArt />
          </div>

          {/* Right table of contents */}
          <ul className="md:col-span-2 lg:col-span-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-x-6 pb-6 lg:pb-12">
            {[
              {
                href: "#prueba",
                title: "Tu espacio, leído por nuestra diseñadora",
                sub: "Propuesta con tu foto en 1 minuto",
              },
              {
                href: "#disena",
                title: "Tu consulta floral hecha a la medida",
                sub: "Diseña tu arreglo paso a paso",
              },
              {
                href: "#lujo",
                title: "Terciopelo, travertino y arte de gran formato",
                sub: "Objetos de Casa de Lujo",
              },
              {
                href: "#tienda",
                title: "Tonos tierra y olivo: la paleta de la temporada",
                sub: "La colección floral",
              },
            ].map((item, idx) => (
              <li
                key={item.href}
                className={`py-3.5 border-t ${
                  idx === 0 ? "border-[var(--ink)]" : "border-[var(--line)]"
                }`}
              >
                <a
                  href={item.href}
                  className="group block font-serif-editorial text-xl italic leading-snug text-[var(--ink)] hover:text-[var(--accent)] transition-colors [text-wrap:balance]"
                >
                  <span>{item.title}</span>
                  <span className="mt-1.5 block font-sans-ui text-[11px] font-medium not-italic uppercase tracking-[0.2em] text-[var(--soft)] group-hover:text-[var(--ink)]">
                    {item.sub}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Editorial service pillars strip */}
      <div className="bg-[var(--ink)] text-[var(--ivory)]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 lg:grid-cols-4 gap-4 px-4 py-4 sm:px-6 lg:px-8 text-xs tracking-[0.14em] uppercase">
          <div className="flex items-center justify-center lg:justify-start text-center lg:text-left lg:whitespace-nowrap">
            Diseño floral a la medida
          </div>
          <div className="flex items-center justify-center text-center lg:whitespace-nowrap">
            Flores de corte diario
          </div>
          <div className="flex items-center justify-center text-center lg:whitespace-nowrap">
            {BRAND.deliveryCoverage}
          </div>
          <div className="flex items-center justify-center lg:justify-end text-center lg:text-right lg:whitespace-nowrap">
            Curaduría de arte y objetos
          </div>
        </div>
      </div>
    </section>
  );
};
