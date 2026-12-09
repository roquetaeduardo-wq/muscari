import React, { useState, useRef, useEffect } from "react";
import { Upload, Loader2, Sparkles, FolderOpen } from "lucide-react";
import { ArrangementSvg } from "./BotanicalArt";
import { DEMO_PROPOSAL, formatMXN, sanitizeHex, SpaceProposal } from "../utils/atelier";

interface SpaceAnalyzerProps {
  onApplyProposal: (proposalText: string, spaceName: string) => void;
  externalFile?: File | null;
}

function resizeImageToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        URL.revokeObjectURL(objectUrl);
        const base64 = dataUrl.split(",")[1] ?? "";
        resolve({ base64, mimeType: "image/jpeg" });
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read image"));
    };
    img.src = objectUrl;
  });
}

export const SpaceAnalyzer: React.FC<SpaceAnalyzerProps> = ({
  onApplyProposal,
  externalFile,
}) => {
  const [place, setPlace] = useState("Mesa del comedor");
  const [budget, setBudget] = useState("$700 a $1,500");
  const [preference, setPreference] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [proposal, setProposal] = useState<SpaceProposal>(DEMO_PROPOSAL);
  const [isCustomResult, setIsCustomResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!externalFile) return;
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(externalFile);
    });
    setSelectedFile(externalFile);
    setErrorMessage("");
    setStatusMessage(
      `Fotografía «${externalFile.name}» importada desde Google Drive. Toca «Ver mi propuesta».`
    );
  }, [externalFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrorMessage("");
    setStatusMessage("Fotografía lista. Toca «Ver mi propuesta» para analizar tu espacio.");
  };

  const handleAnalyze = async () => {
    setErrorMessage("");
    if (!selectedFile) {
      setStatusMessage("Primero sube o toma una fotografía de tu espacio.");
      fileInputRef.current?.click();
      return;
    }

    setLoading(true);
    setStatusMessage("Observando tus colores, iluminación y materiales…");

    try {
      const { base64, mimeType } = await resizeImageToBase64(selectedFile);
      const res = await fetch("/api/analyze-space", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          place,
          budget,
          preference,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No pudimos analizar tu espacio ahora mismo.");
      }

      if (data.proposal) {
        setProposal(data.proposal);
        setIsCustomResult(true);
        setStatusMessage("");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "No pudimos analizar la foto en este momento. Puedes continuar con tu pedido abajo.";
      setErrorMessage(msg);
      setStatusMessage("");
    } finally {
      setLoading(false);
    }
  };

  const paletteColors =
    proposal.paleta
      ?.map((p) => sanitizeHex(p.hex, ""))
      .filter(Boolean) || [];
  const effectivePalette =
    paletteColors.length > 0
      ? paletteColors
      : DEMO_PROPOSAL.paleta.map((p) => p.hex);

  const vaseHex = sanitizeHex(
    proposal.color_florero,
    /barro|terracota/i.test(proposal.florero || "")
      ? "#c97b5a"
      : /vidrio|cristal/i.test(proposal.florero || "")
      ? "#bcd9df"
      : /negro/i.test(proposal.florero || "")
      ? "#2b2b2b"
      : "#e8e2d6"
  );

  const handleUseProposal = () => {
    const summary = `Quiero la propuesta «${proposal.titulo}»: ${(proposal.flores || []).join(
      ", "
    )}. Florero: ${proposal.florero}. Tamaño: ${proposal.tamano}.`;
    onApplyProposal(summary, place);
  };

  return (
    <section id="prueba" className="bg-[var(--blush)] py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1240px]">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-8 items-stretch">
          {/* Left panel: Upload & parameters */}
          <div className="bg-[var(--paper)] border border-[var(--line)] p-6 sm:p-9 flex flex-col">
            <p className="mb-3 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--ink)]">
              <span className="inline-block h-px w-10 bg-[var(--ink)]" aria-hidden="true" />
              Servicio exclusivo
            </p>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl leading-[0.98] text-[var(--ink)]">
              Tu propuesta en un minuto
            </h2>
            <p className="mt-3 text-base text-[var(--soft)] max-w-[44ch]">
              Toma o sube una foto del lugar donde irá el arreglo. Analizamos tus muebles, tonos y
              luz para sugerir flores, florero y proporción ideales.
            </p>

            <label className="relative mt-6 mb-5 grid min-h-[210px] cursor-pointer place-items-center overflow-hidden border border-dashed border-[var(--soft)] p-5 text-center transition-colors hover:border-[var(--ink)] focus-within:outline-2 focus-within:outline-[var(--accent)]">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Subir fotografía de tu espacio"
              />
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Vista previa de tu espacio"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-[var(--ink)]">
                  <Upload className="w-6 h-6 text-[var(--accent)]" strokeWidth={1.5} aria-hidden="true" />
                  <span className="text-sm font-semibold">Toca para subir o tomar una foto</span>
                  <span className="text-xs text-[var(--soft)]">
                    Comedor, isla de cocina, sala, recibidor…
                  </span>
                </div>
              )}
            </label>

            <div className="-mt-2 mb-5 flex justify-end">
              <a
                href="#drive"
                className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent)] hover:underline"
              >
                <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>O elige una foto desde Google Drive</span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                  ¿Dónde va?
                </span>
                <select
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  className="mt-1 w-full min-h-[44px] border-b border-[var(--ink)] bg-transparent py-2 text-base text-[var(--ink)] focus:outline-none"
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
                  Presupuesto aproximado
                </span>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="mt-1 w-full min-h-[44px] border-b border-[var(--ink)] bg-transparent py-2 text-base text-[var(--ink)] focus:outline-none"
                >
                  <option>Hasta $700</option>
                  <option>$700 a $1,500</option>
                  <option>$1,500 a $3,000</option>
                  <option>Más de $3,000</option>
                </select>
              </label>
            </div>

            <label className="block mt-4 mb-6">
              <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                ¿Algo que te guste o quieras evitar? (opcional)
              </span>
              <input
                type="text"
                value={preference}
                onChange={(e) => setPreference(e.target.value)}
                placeholder="Ej. tonos pastel, sin lilis, algo que dure más de una semana"
                className="mt-1 w-full min-h-[44px] border-b border-[var(--ink)] bg-transparent py-2 text-base text-[var(--ink)] placeholder:text-[var(--soft)]/70 focus:outline-none"
              />
            </label>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading}
              className="mt-auto inline-flex w-full min-h-[48px] items-center justify-center gap-2 bg-[var(--ink)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] hover:bg-[var(--accent)] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Analizando tu espacio…</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  <span>Ver mi propuesta</span>
                </>
              )}
            </button>

            {statusMessage && !errorMessage && (
              <p className="mt-3 text-xs text-[var(--soft)]" role="status">
                {statusMessage}
              </p>
            )}
            {errorMessage && (
              <p className="mt-3 text-xs font-medium text-[var(--accent)]" role="alert">
                {errorMessage}
              </p>
            )}
          </div>

          {/* Right panel: Editorial Proposal Result */}
          <div
            className="bg-[var(--paper)] border border-[var(--line)] p-6 sm:p-9 flex flex-col justify-between"
            aria-live="polite"
          >
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                {isCustomResult
                  ? "Propuesta generada para tu fotografía"
                  : "Ejemplo de propuesta · Sube tu foto para ver la tuya"}
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-6 items-start">
                <div className="mx-auto w-full max-w-[200px] bg-[var(--blush)]/60 p-3">
                  <ArrangementSvg
                    colors={effectivePalette}
                    vaseColor={vaseHex}
                    tall={Boolean(proposal.alto)}
                  />
                </div>

                <div>
                  <h3 className="font-serif-editorial text-3xl italic leading-tight text-[var(--ink)]">
                    {proposal.titulo}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-[var(--soft)] leading-relaxed">
                    {proposal.resumen}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(proposal.paleta || []).slice(0, 6).map((swatch, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center gap-2 border border-[var(--line)] px-2.5 py-1 text-xs text-[var(--ink)]"
                      >
                        <span
                          className="inline-block h-3.5 w-3.5 border border-black/15 shrink-0"
                          style={{ backgroundColor: sanitizeHex(swatch.hex, "#ccc") }}
                          aria-hidden="true"
                        />
                        <span>{swatch.nombre}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]">
                      Flores y follaje sugeridos
                    </p>
                    <ul className="mt-1.5 list-disc pl-5 text-sm text-[var(--ink)]/90 space-y-0.5">
                      {(proposal.flores || []).slice(0, 6).map((fl, i) => (
                        <li key={i}>{fl}</li>
                      ))}
                    </ul>
                  </div>

                  <dl className="mt-4 space-y-1 text-sm">
                    <div>
                      <dt className="inline font-semibold text-[var(--ink)]">Florero: </dt>
                      <dd className="inline text-[var(--ink)]/85">{proposal.florero}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-[var(--ink)]">Proporción: </dt>
                      <dd className="inline text-[var(--ink)]/85">{proposal.tamano}</dd>
                    </div>
                  </dl>

                  <div className="mt-4 pt-3 border-t border-[var(--line)]">
                    <p className="font-serif-editorial text-3xl italic text-[var(--ink)] tabular-nums">
                      {proposal.precio_min && proposal.precio_max
                        ? `${formatMXN(proposal.precio_min)} a ${formatMXN(proposal.precio_max)}`
                        : proposal.precio_min
                        ? `Desde ${formatMXN(proposal.precio_min)}`
                        : "Por cotizar"}
                    </p>
                    <p className="text-xs text-[var(--soft)]">
                      Inversión estimada; la confirmamos contigo al recibir tu encargo.
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[var(--ink)]/90 border-t border-[var(--line)] pt-4">
                {proposal.por_que}
              </p>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={handleUseProposal}
                className="inline-flex min-h-[46px] items-center justify-center bg-[var(--ink)] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] hover:bg-[var(--accent)] transition-colors cursor-pointer"
              >
                Quiero esta propuesta en mi pedido
              </button>
            </div>
          </div>
        </div>

        {/* 3-Step editorial process */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-7">
          {[
            {
              n: "1. Nos mandas tu foto",
              d: "Leemos el estilo, los materiales y la paleta cromática real de tu espacio.",
            },
            {
              n: "2. Recibes tu proyección",
              d: "Te proponemos flores, silueta y florero pensados para armonizar con tus muebles.",
            },
            {
              n: "3. Lo llevamos a tu casa",
              d: "Armamos tu arreglo a mano el mismo día de entrega y lo colocamos listo para lucir.",
            },
          ].map((step) => (
            <div key={step.n} className="border-t border-[var(--ink)] pt-4">
              <h3 className="font-serif-editorial text-2xl italic text-[var(--ink)]">{step.n}</h3>
              <p className="mt-1.5 text-sm text-[var(--soft)]">{step.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
