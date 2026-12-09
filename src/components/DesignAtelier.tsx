import React, { useMemo, useState, useEffect, useRef } from "react";
import { Check, CloudUpload, Copy, Download, ExternalLink, Loader2 } from "lucide-react";
import {
  buildFichaSummaryText,
  buildImagePrompt,
  buildStaticDesignerLetter,
  calculateWizardPrice,
  createBlankWizardState,
  displayStepValue,
  findOption,
  formatMXN,
  getAtelierStepsForMonth,
  getStepOptions,
  isStepDone,
  isStepSurprise,
  resolveDesignVisualSpec,
  WizardState,
} from "../utils/atelier";
import { renderDesignPreviewDataUrl } from "../utils/designImageRenderer";
import { uploadDataUrlToDrive } from "../services/googleDrive";
import { isSafeExternalUrl } from "../utils/driveHelpers";
import { AtelierStep } from "../data/catalog";
import { ArrangementSvg, StepOptionIcon } from "./BotanicalArt";

interface DesignAtelierProps {
  onSendDesignToOrder: (summaryText: string, spaceName: string) => void;
  accessToken?: string | null;
  onRequestGoogleSignIn?: () => Promise<string | null>;
  onSavedToDrive?: () => void;
}

export const DesignAtelier: React.FC<DesignAtelierProps> = ({
  onSendDesignToOrder,
  accessToken,
  onRequestGoogleSignIn,
  onSavedToDrive,
}) => {
  const steps = useMemo(() => getAtelierStepsForMonth(new Date().getMonth() + 1), []);
  const [stepIndex, setStepIndex] = useState(0);
  const [wizard, setWizard] = useState<WizardState>(() => createBlankWizardState());
  const [errorMsg, setErrorMsg] = useState("");
  const [lastChangedKey, setLastChangedKey] = useState<string | null>(null);
  const [letterText, setLetterText] = useState("");
  const [letterStatus, setLetterStatus] = useState<"idle" | "loading" | "done">("idle");
  const [promptCopied, setPromptCopied] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [savingToDrive, setSavingToDrive] = useState(false);
  const [driveSavedLink, setDriveSavedLink] = useState<string | null>(null);
  const [driveError, setDriveError] = useState("");

  const sectionRef = useRef<HTMLElement>(null);
  const fichaRef = useRef<HTMLElement>(null);
  const letterRequestId = useRef(0);
  const autoAdvanceTimer = useRef<number | null>(null);
  const [showMobileBar, setShowMobileBar] = useState(false);

  const currentStep = steps[stepIndex];
  const isFinalStep = stepIndex === steps.length - 1;
  const currentOptions = useMemo(() => getStepOptions(currentStep), [currentStep]);

  const completedCount = useMemo(
    () => steps.filter((s) => s.k !== "fin" && isStepDone(wizard, s)).length,
    [steps, wizard]
  );

  useEffect(() => {
    return () => {
      if (autoAdvanceTimer.current) window.clearTimeout(autoAdvanceTimer.current);
    };
  }, []);

  // Mobile floating summary bar visibility
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const fichaEl = fichaRef.current;
    if (!sectionEl || !fichaEl || typeof IntersectionObserver === "undefined") return;

    let inSection = false;
    let inFicha = false;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === sectionEl) inSection = entry.isIntersecting;
          if (entry.target === fichaEl) inFicha = entry.isIntersecting;
        });
        setShowMobileBar(inSection && !inFicha && !isFinalStep);
      },
      { threshold: 0 }
    );

    obs.observe(sectionEl);
    obs.observe(fichaEl);
    return () => obs.disconnect();
  }, [isFinalStep]);

  // Automatically render downloadable preview image & fetch designer letter on final step
  useEffect(() => {
    if (!isFinalStep) return;
    const spec = resolveDesignVisualSpec(wizard, steps);
    const dataUrl = renderDesignPreviewDataUrl(spec);
    if (dataUrl) {
      setGeneratedImageUrl(dataUrl);
    }

    const reqId = ++letterRequestId.current;
    const fallback = buildStaticDesignerLetter(wizard, steps);
    setLetterText(fallback);
    setLetterStatus("loading");

    const summary = buildFichaSummaryText(wizard, steps);
    fetch("/api/designer-letter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ summary }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Letter endpoint failed");
        return res.json();
      })
      .then((data) => {
        if (letterRequestId.current === reqId && data?.letter) {
          setLetterText(data.letter);
        }
      })
      .catch(() => {
        // Keep the handcrafted static letter gracefully
      })
      .finally(() => {
        if (letterRequestId.current === reqId) {
          setLetterStatus("done");
        }
      });
  }, [isFinalStep]); // eslint-disable-line react-hooks/exhaustive-deps

  const isSelected = (val: string): boolean => {
    if (currentStep.k === "fin") return false;
    if (currentStep.multi) return wizard.flores.includes(val);
    return wizard[currentStep.k] === val;
  };

  const handleSelectOption = (optValue: string, isOther?: boolean, isCustom?: boolean) => {
    if (autoAdvanceTimer.current) {
      window.clearTimeout(autoAdvanceTimer.current);
      autoAdvanceTimer.current = null;
    }
    setErrorMsg("");

    if (currentStep.multi) {
      let next = [...wizard.flores];
      if (optValue === "Sorpréndeme") {
        next = next.includes("Sorpréndeme") ? [] : ["Sorpréndeme"];
      } else {
        next = next.filter((v) => v !== "Sorpréndeme");
        const idx = next.indexOf(optValue);
        if (idx >= 0) {
          next.splice(idx, 1);
        } else if (next.length >= (currentStep.multi ?? 4)) {
          setErrorMsg(`Máximo ${currentStep.multi} flores: quita una para elegir otra.`);
          return;
        } else {
          next.push(optValue);
        }
      }
      setWizard((prev) => ({ ...prev, flores: next }));
      setLastChangedKey("flores");
      return;
    }

    const key = currentStep.k;
    if (key === "fin") return;

    setWizard((prev) => ({ ...prev, [key]: optValue }));
    setLastChangedKey(key);

    if (!isOther && !isCustom && key !== "aroma") {
      const targetIndex = stepIndex;
      autoAdvanceTimer.current = window.setTimeout(() => {
        setStepIndex((curr) => (curr === targetIndex ? Math.min(steps.length - 1, curr + 1) : curr));
      }, 650);
    }
  };

  const handleNext = () => {
    if (!isStepDone(wizard, currentStep)) {
      const hasMainSelection = currentStep.multi
        ? wizard.flores.length > 0
        : Boolean(currentStep.k !== "fin" && wizard[currentStep.k]);

      setErrorMsg(
        hasMainSelection
          ? `Escribe tu ${currentStep.otro ?? "opción"} para continuar.`
          : currentStep.multi
          ? "Elige al menos una flor, o selecciona «Sorpréndeme»."
          : "Elige una opción para continuar, o selecciona «Sorpréndeme»."
      );
      return;
    }
    setErrorMsg("");
    setStepIndex((i) => Math.min(steps.length - 1, i + 1));
  };

  const handleSurpriseRest = () => {
    if (autoAdvanceTimer.current) {
      window.clearTimeout(autoAdvanceTimer.current);
      autoAdvanceTimer.current = null;
    }
    setErrorMsg("");
    setWizard((prev) => {
      const next = { ...prev };
      steps.forEach((s) => {
        if (s.k === "fin" || isStepDone(next, s)) return;
        if (s.k === "flores") {
          next.flores = ["Sorpréndeme"];
        } else {
          next[s.k] = "Sorpréndeme";
        }
      });
      return next;
    });
    setStepIndex(steps.length - 1);
  };

  const handleReset = () => {
    setWizard(createBlankWizardState());
    setStepIndex(0);
    setErrorMsg("");
    setLetterText("");
    setLetterStatus("idle");
    setGeneratedImageUrl(null);
    setDriveSavedLink(null);
    setDriveError("");
  };

  const handleSaveAtelierToDrive = async () => {
    if (!generatedImageUrl) return;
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
      const slug = (displayStepValue(wizard, "uso") || "diseno")
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-|-$/g, "");
      const saved = await uploadDataUrlToDrive(token, {
        filename: `muscari-decor-${slug || "diseno"}.png`,
        dataUrl: generatedImageUrl,
        description: buildFichaSummaryText(wizard, steps),
        ensureMuscariFolder: true,
      });
      setDriveSavedLink(
        isSafeExternalUrl(saved.webViewLink) ? saved.webViewLink ?? null : null
      );
      onSavedToDrive?.();
    } catch (err: unknown) {
      setDriveError(
        err instanceof Error ? err.message : "No se pudo guardar la lámina en Google Drive."
      );
    } finally {
      setSavingToDrive(false);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(buildImagePrompt(wizard));
      setPromptCopied(true);
      setTimeout(() => setPromptCopied(false), 2000);
    } catch {
      setPromptCopied(false);
    }
  };

  // Live preview styling for Ficha de Diseño
  const isPaletteVeiled = isStepSurprise(wizard, "paleta");
  const fichaPalette =
    wizard.paleta === "Mi propia paleta"
      ? wizard.pal
      : isPaletteVeiled
      ? ["#d8cfc3", "#bfb5a8", "#e9e2d8", "#cfc6b9"]
      : findOption(steps, "paleta", wizard.paleta)?.c ?? [
          "#f28aa8",
          "#ffffff",
          "#f7c6a3",
          "#e85d75",
        ];
  const fichaVaseColor = isStepSurprise(wizard, "florero")
    ? "#bfb5a8"
    : findOption(steps, "florero", wizard.florero)?.col ?? "#e8e2d6";
  const isTallArrangement = Boolean(findOption(steps, "forma", wizard.forma)?.alto);
  const estimatedPrice = calculateWizardPrice(wizard);

  const selectedOption = [...currentOptions].reverse().find((o) => isSelected(o.v));
  const activeTip = selectedOption?.t || currentStep.tip || "";

  const summaryRows: { key: string; label: string; value: string; isSurprise: boolean }[] = [
    ...steps
      .filter((s) => s.k !== "fin")
      .map((s) => {
        const val = displayStepValue(wizard, s.k);
        return {
          key: s.k,
          label: s.k === "aroma" ? "Aroma" : s.n,
          value: val,
          isSurprise: val.startsWith("✦"),
        };
      }),
    {
      key: "freq",
      label: "Entrega",
      value: wizard.freq,
      isSurprise: false,
    },
  ];

  const promptText = buildImagePrompt(wizard);

  return (
    <section
      ref={sectionRef}
      id="disena"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[var(--line)]"
    >
      <div className="mx-auto max-w-[1240px]">
        <p className="mb-3 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--ink)]">
          <span className="inline-block h-px w-10 bg-[var(--ink)]" aria-hidden="true" />
          La consulta
        </p>
        <h2 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl leading-[0.98] text-[var(--ink)]">
          Diseña tu arreglo con tu diseñadora
        </h2>
        <p className="mt-4 text-base sm:text-lg text-[var(--soft)] max-w-[56ch]">
          Una sesión guiada paso a paso: te preguntamos lo que preguntaría nuestra diseñadora en
          persona y te orientamos en cada elección hasta armar tu ficha única.
        </p>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-8 items-start">
          {/* Left: Interactive consultation panel */}
          <div className="bg-[var(--paper)] border border-[var(--line)] p-5 sm:p-8">
            {/* Stepper tab bar */}
            <div
              className="flex gap-1 overflow-x-auto border-b border-[var(--line)] pb-1 mb-5"
              role="navigation"
              aria-label="Pasos de la consulta"
            >
              {steps.map((step, i) => {
                const completed = isStepDone(wizard, step);
                const surprise = step.k !== "fin" && isStepSurprise(wizard, step.k);
                const isCurrent = i === stepIndex;
                return (
                  <button
                    key={step.k}
                    type="button"
                    onClick={() => {
                      setErrorMsg("");
                      setStepIndex(i);
                    }}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`shrink-0 whitespace-nowrap px-3 py-2 text-[11px] font-medium uppercase tracking-[0.16em] border-b-2 transition-colors cursor-pointer ${
                      isCurrent
                        ? "border-[var(--accent)] text-[var(--ink)]"
                        : completed
                        ? "border-transparent text-[var(--ink)]/85 hover:text-[var(--ink)]"
                        : "border-transparent text-[var(--soft)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {step.n}
                    {completed ? (surprise ? " ✦" : " ✓") : ""}
                  </button>
                );
              })}
            </div>

            {/* Progress bar */}
            <div className="h-0.5 w-full bg-[var(--line)]">
              <div
                className="h-full bg-[var(--ink)] transition-all duration-300"
                style={{ width: `${Math.round(((stepIndex + 1) / steps.length) * 100)}%` }}
              />
            </div>

            <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--soft)] tabular-nums">
              Paso {stepIndex + 1} de {steps.length}
            </p>
            <h3 className="mt-1.5 font-serif-editorial text-3xl sm:text-4xl italic text-[var(--ink)]">
              {currentStep.q}
            </h3>
            <p className="mt-1.5 text-sm sm:text-base text-[var(--soft)]">{currentStep.sub}</p>

            {/* Options Grid */}
            {currentOptions.length > 0 && (
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3" role="group" aria-label={currentStep.q}>
                {currentOptions.map((opt) => {
                  const pressed = isSelected(opt.v);
                  return (
                    <button
                      key={opt.v}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => handleSelectOption(opt.v, opt.other, opt.custom)}
                      className={`group text-left border transition-colors flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                        pressed
                          ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                          : "border-[var(--line)] bg-transparent text-[var(--ink)] hover:border-[var(--ink)]"
                      }`}
                    >
                      <span
                        className={`block w-full aspect-[4/3] overflow-hidden ${
                          opt.sp
                            ? "bg-[var(--ink)] text-[var(--ivory)]"
                            : pressed
                            ? "bg-[var(--paper)] text-[var(--ink)]"
                            : "bg-[var(--blush)] text-[var(--ink)]"
                        }`}
                      >
                        <StepOptionIcon
                          iconKey={opt.ic}
                          paletteColors={
                            currentStep.k === "paleta"
                              ? opt.custom
                                ? wizard.pal
                                : opt.sp
                                ? undefined
                                : opt.c
                              : undefined
                          }
                        />
                      </span>

                      <span className="p-3 flex flex-col gap-1">
                        {(opt.badge || opt.tag) && (
                          <span
                            className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
                              pressed ? "text-[var(--bg)]/80" : "text-[var(--accent)]"
                            }`}
                          >
                            {opt.badge || "De temporada"}
                          </span>
                        )}
                        <span className="font-serif-editorial text-lg leading-tight">{opt.v}</span>
                        {opt.s && (
                          <span
                            className={`text-xs leading-snug ${
                              pressed ? "text-[var(--bg)]/75" : "text-[var(--soft)]"
                            }`}
                          >
                            {opt.s}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Extra step-specific controls */}
            {currentStep.k !== "fin" && isSelected("Otra") && (
              <label className="block mt-5">
                <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                  Escribe tu {currentStep.otro}
                </span>
                <input
                  type="text"
                  maxLength={80}
                  value={wizard.otra[currentStep.k] ?? ""}
                  onChange={(e) =>
                    setWizard((prev) => ({
                      ...prev,
                      otra: { ...prev.otra, [currentStep.k]: e.target.value },
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && isStepDone(wizard, currentStep)) {
                      handleNext();
                    }
                  }}
                  placeholder="Cuéntanos cuál prefieres"
                  className="mt-1 w-full min-h-[44px] border-b border-[var(--ink)] bg-transparent py-2 text-base text-[var(--ink)] focus:outline-none"
                />
              </label>
            )}

            {currentStep.k === "paleta" && wizard.paleta === "Mi propia paleta" && (
              <div className="mt-5 flex flex-wrap items-center gap-4 border border-[var(--line)] p-4">
                <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                  Tus 4 tonos
                </span>
                <div className="flex items-center gap-3">
                  {wizard.pal.map((hex, i) => (
                    <label key={i} className="cursor-pointer">
                      <span className="sr-only">Color {i + 1}</span>
                      <input
                        type="color"
                        value={hex}
                        onChange={(e) => {
                          const nextPal = [...wizard.pal];
                          nextPal[i] = e.target.value;
                          setWizard((prev) => ({ ...prev, pal: nextPal }));
                        }}
                        className="h-11 w-11 cursor-pointer border border-[var(--line)] bg-transparent p-1"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {currentStep.k === "aroma" && (
              <div className="mt-6 space-y-4">
                <label className="block">
                  <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                    ¿Cada cuánto lo quieres?
                  </span>
                  <select
                    value={wizard.freq}
                    onChange={(e) => {
                      setWizard((prev) => ({ ...prev, freq: e.target.value }));
                      setLastChangedKey("freq");
                    }}
                    className="mt-1 w-full sm:w-72 min-h-[44px] border-b border-[var(--ink)] bg-transparent py-2 text-base text-[var(--ink)] focus:outline-none"
                  >
                    <option>Una sola vez</option>
                    <option>Cada semana</option>
                    <option>Cada 15 días</option>
                    <option>Cada mes</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                    Notas para tu diseñadora (alergias, mascotas, ocasión especial)
                  </span>
                  <textarea
                    value={wizard.notas}
                    onChange={(e) => setWizard((prev) => ({ ...prev, notas: e.target.value }))}
                    placeholder="Ej. tengo gatos, evitar lilis; es para el aniversario de mis papás"
                    className="mt-2 w-full min-h-[90px] border border-[var(--line)] bg-transparent p-3 text-base text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                </label>
                <p className="text-xs text-[var(--soft)]">
                  Las entregas recurrentes incluyen 10% de cortesía por envío.
                </p>
              </div>
            )}

            {/* Final Step: Generated Image, Designer Letter & Image Prompt */}
            {isFinalStep && (
              <div className="mt-6 space-y-6">
                {generatedImageUrl && (
                  <div className="border border-[var(--line)] bg-[var(--bg)] p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--accent)]">
                          Imagen generada automáticamente
                        </p>
                        <p className="text-xs text-[var(--soft)]">
                          Lámina editorial de tu arreglo lista para guardar o compartir por WhatsApp.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={generatedImageUrl}
                          download="muscari-decor-diseno.png"
                          className="inline-flex items-center gap-2 border border-[var(--ink)] bg-[var(--paper)] px-4 py-2 min-h-[40px] text-xs font-medium uppercase tracking-[0.16em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Descargar imagen</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleSaveAtelierToDrive}
                          disabled={savingToDrive}
                          className="inline-flex items-center gap-2 bg-[var(--ink)] px-4 py-2 min-h-[40px] text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg)] hover:bg-[var(--accent)] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {savingToDrive ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                              <span>Guardando…</span>
                            </>
                          ) : (
                            <>
                              <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{driveSavedLink ? "Guardado en Drive" : "Guardar en Drive"}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    {driveError && (
                      <p className="mb-3 text-xs font-medium text-[var(--accent)]" role="alert">
                        {driveError}
                      </p>
                    )}
                    {driveSavedLink && (
                      <p className="mb-3 text-xs text-[var(--ink)]">
                        Guardado en tu carpeta «Muscari Decor» de Google Drive.{" "}
                        <a
                          href={driveSavedLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] underline"
                        >
                          <span>Abrir archivo</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </p>
                    )}
                    <div className="mx-auto max-w-[360px] border border-[var(--line)] bg-[var(--paper)]">
                      <img
                        src={generatedImageUrl}
                        alt="Imagen editorial generada de tu arreglo Muscari Decor"
                        data-testid="atelier-generated-image"
                        className="w-full h-auto block"
                      />
                    </div>
                  </div>
                )}

                <div className="border-t border-b border-[var(--line)] py-5">
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--accent)]">
                      Carta de tu diseñadora
                    </span>
                    {letterStatus === "loading" && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[var(--soft)]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        Escribiendo…
                      </span>
                    )}
                  </div>
                  <p className="font-serif-editorial text-lg sm:text-xl italic leading-relaxed text-[var(--ink)] whitespace-pre-wrap">
                    {letterText}
                  </p>
                </div>

                <div className="border border-[var(--line)] p-4 bg-[var(--bg)]">
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--soft)]">
                    Descripción editorial de referencia
                  </p>
                  <p className="mt-2 text-sm text-[var(--ink)]/90 leading-relaxed">{promptText}</p>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="mt-3 inline-flex items-center gap-2 border border-[var(--ink)] px-4 py-2 min-h-[40px] text-xs font-medium uppercase tracking-[0.16em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors cursor-pointer"
                  >
                    {promptCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>¡Copiada!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copiar descripción</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onSendDesignToOrder(
                        buildFichaSummaryText(wizard, steps),
                        wizard.espacio || "Mesa del comedor"
                      )
                    }
                    className="inline-flex min-h-[48px] items-center justify-center bg-[var(--ink)] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] hover:bg-[var(--accent)] transition-colors cursor-pointer"
                  >
                    Pedir este diseño
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[48px] items-center justify-center border border-[var(--ink)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors cursor-pointer"
                  >
                    Empezar otro
                  </button>
                </div>
              </div>
            )}

            {/* Designer note */}
            {!isFinalStep && (
              <div className="mt-6 border border-[var(--line)] bg-[var(--bg)] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                  Nota de tu diseñadora
                </p>
                <p className="mt-1.5 font-serif-editorial text-lg italic leading-snug text-[var(--ink)]">
                  {activeTip}
                </p>
              </div>
            )}

            {errorMsg && (
              <p className="mt-3 text-xs font-medium text-[var(--accent)]" role="alert">
                {errorMsg}
              </p>
            )}

            {/* Navigation Footer */}
            {!isFinalStep && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--line)]">
                <button
                  type="button"
                  onClick={() => stepIndex > 0 && setStepIndex((i) => i - 1)}
                  disabled={stepIndex === 0}
                  className="inline-flex min-h-[44px] items-center justify-center border border-[var(--ink)] px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  Atrás
                </button>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleSurpriseRest}
                    className="inline-flex min-h-[44px] items-center justify-center border border-[var(--ink)] px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors cursor-pointer"
                  >
                    Sorpréndeme en lo demás
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex min-h-[44px] items-center justify-center bg-[var(--ink)] px-6 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg)] hover:bg-[var(--accent)] transition-colors cursor-pointer"
                  >
                    {stepIndex === steps.length - 2 ? "Ver mi ficha" : "Siguiente"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Sticky Ficha de Diseño summary */}
          <aside
            ref={fichaRef}
            id="ficha-diseno"
            aria-live="polite"
            className="bg-[var(--paper)] border border-[var(--line)] p-6 sm:p-8 lg:sticky lg:top-20"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--soft)]">
                Tu ficha de diseño
              </p>
              <span className="text-xs font-medium text-[var(--ink)] tabular-nums">
                {completedCount}/{steps.length - 1}
              </span>
            </div>

            <div className="relative mx-auto my-4 max-w-[230px]">
              <div className={isPaletteVeiled ? "grayscale opacity-60" : ""}>
                <ArrangementSvg
                  colors={fichaPalette}
                  vaseColor={fichaVaseColor}
                  tall={isTallArrangement}
                />
              </div>
              {isPaletteVeiled && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 grid place-items-center font-serif-editorial text-8xl italic text-[var(--accent)]"
                >
                  ?
                </span>
              )}
            </div>

            <dl className="mt-4 divide-y divide-[var(--line)] border-t border-b border-[var(--line)] text-sm">
              {summaryRows.map((row) => (
                <div
                  key={row.key}
                  className={`flex items-baseline justify-between gap-4 py-2 ${
                    row.key === lastChangedKey ? "ficha-flash" : ""
                  }`}
                >
                  <dt className="text-[var(--soft)] shrink-0">{row.label}</dt>
                  <dd
                    className={`text-right font-medium truncate max-w-[65%] ${
                      row.isSurprise ? "italic text-[var(--accent)]" : "text-[var(--ink)]"
                    }`}
                    title={row.value || "Sin definir"}
                  >
                    {row.value || "—"}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-5">
              <p
                className="font-serif-editorial text-3xl italic text-[var(--ink)] tabular-nums"
                data-testid="ficha-price"
              >
                {estimatedPrice
                  ? wizard.freq !== "Una sola vez"
                    ? `${formatMXN(estimatedPrice)} por entrega`
                    : `Desde ${formatMXN(estimatedPrice)}`
                  : "—"}
              </p>
              <p className="mt-1 text-xs text-[var(--soft)]">
                Estimado orientativo; tu diseñadora lo confirma contigo.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Compact Mobile Progress Jump Bar (<= 15% viewport height) */}
      {showMobileBar && (
        <a
          href="#ficha-diseno"
          className="lg:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-3 bg-[var(--ink)] text-[var(--bg)] px-5 py-2.5 min-h-[44px] text-xs font-medium uppercase tracking-[0.16em] shadow-lg whitespace-nowrap"
        >
          <span>Tu ficha</span>
          <span className="font-serif-editorial text-base italic tabular-nums">
            {completedCount}/{steps.length - 1}
          </span>
        </a>
      )}
    </section>
  );
};
