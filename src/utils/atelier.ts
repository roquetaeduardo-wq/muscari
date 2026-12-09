import {
  ALL_PRODUCTS,
  AtelierOption,
  AtelierStep,
  BASE_ATELIER_STEPS,
  OTHER_OPTION,
  SURPRISE_OPTION,
} from "../data/catalog";

export interface WizardState {
  uso: string;
  espacio: string;
  estilo: string;
  paleta: string;
  flores: string[];
  forma: string;
  florero: string;
  aroma: string;
  freq: string;
  notas: string;
  otra: Record<string, string>;
  pal: string[];
}

export interface SpaceProposal {
  titulo: string;
  resumen: string;
  paleta: { nombre: string; hex: string }[];
  flores: string[];
  florero: string;
  color_florero?: string;
  alto?: boolean;
  tamano: string;
  precio_min: number;
  precio_max: number;
  por_que: string;
}

export const DEMO_PROPOSAL: SpaceProposal = {
  titulo: "Centro de mesa Terracota Suave",
  resumen:
    "Tu comedor combina madera cálida y muros claros: un arreglo bajo y orgánico en tonos rubor y marfil ilumina la mesa sin interrumpir la conversación.",
  paleta: [
    { nombre: "Rosa palo", hex: "#f28aa8" },
    { nombre: "Marfil", hex: "#ffffff" },
    { nombre: "Durazno", hex: "#f7c6a3" },
    { nombre: "Coral suave", hex: "#e85d75" },
  ],
  flores: [
    "Rosas de jardín rosa palo",
    "Claveles marfil",
    "Ranúnculos durazno",
    "Eucalipto fresco",
  ],
  florero: "Cuenco bajo de barro color terracota",
  color_florero: "#c97b5a",
  alto: false,
  tamano: "Bajo y ancho · 35 cm de diámetro × 25 cm de alto",
  precio_min: 890,
  precio_max: 1150,
  por_que:
    "La terracota dialoga con la veta de tu madera y los matices rosados aportan calidez editorial sin competir con las sillas.",
};

export function formatMXN(value: number): string {
  return "$" + Math.round(value).toLocaleString("es-MX");
}

export function sanitizeHex(value: string | undefined, fallback: string): string {
  const clean = String(value ?? "").trim();
  return /^#[0-9a-f]{6}$/i.test(clean) ? clean : fallback;
}

export function createBlankWizardState(): WizardState {
  return {
    uso: "",
    espacio: "",
    estilo: "",
    paleta: "",
    flores: [],
    forma: "",
    florero: "",
    aroma: "",
    freq: "Una sola vez",
    notas: "",
    otra: {},
    pal: ["#7a1e2e", "#f28aa8", "#f4efe8", "#8a9a5b"],
  };
}

export function getAtelierStepsForMonth(month: number): AtelierStep[] {
  return BASE_ATELIER_STEPS.map((step) => {
    if (step.k !== "uso" || !step.o) return step;
    const rank = (opt: AtelierOption & { tag?: boolean }) =>
      opt.priority ? 2 : opt.tag ? 1 : 0;
    const sorted = [...step.o]
      .map((opt) => ({
        ...opt,
        tag: Boolean(opt.m && opt.m.includes(month)),
      }))
      .sort((a, b) => rank(b) - rank(a));
    return { ...step, o: sorted };
  });
}

export function getStepOptions(step: AtelierStep): AtelierOption[] {
  if (!step.o) return [];
  return [...step.o, ...(step.noOtra ? [] : [OTHER_OPTION]), SURPRISE_OPTION];
}

export function findOption(
  steps: AtelierStep[],
  key: AtelierStep["k"],
  value: string
): AtelierOption | undefined {
  const step = steps.find((s) => s.k === key);
  if (!step) return undefined;
  return getStepOptions(step).find((o) => o.v === value);
}

export function isStepSurprise(state: WizardState, key: AtelierStep["k"]): boolean {
  if (key === "fin") return false;
  if (key === "flores") return state.flores.includes("Sorpréndeme");
  return state[key] === "Sorpréndeme";
}

export function displayStepValue(state: WizardState, key: AtelierStep["k"]): string {
  if (key === "fin") return "";
  if (key === "flores") {
    return state.flores
      .map((f) =>
        f === "Otra"
          ? state.otra.flores?.trim() || "Otra flor"
          : f === "Sorpréndeme"
          ? "✦ Sorpresa"
          : f
      )
      .join(", ");
  }
  const value = state[key];
  if (!value) return "";
  if (value === "Sorpréndeme") return "✦ Sorpresa";
  if (value === "Otra") return state.otra[key]?.trim() || "Otra";
  return value;
}

export function isStepDone(state: WizardState, step: AtelierStep): boolean {
  if (step.k === "fin") return false;
  if (step.multi) {
    const arr = state.flores;
    return (
      arr.length > 0 &&
      (!arr.includes("Otra") || Boolean((state.otra.flores ?? "").trim()))
    );
  }
  const val = state[step.k];
  return Boolean(val) && (val !== "Otra" || Boolean((state.otra[step.k] ?? "").trim()));
}

export function calculateWizardPrice(state: WizardState): number | null {
  if (!state.forma) return null;
  const baseByShape: Record<string, number> = {
    "Bajo y redondo": 850,
    "Alto y escultural": 1350,
    Cascada: 1600,
    "Asimétrico tipo ikebana": 950,
    "Varias piezas pequeñas": 1400,
  };
  let total = baseByShape[state.forma] ?? 1200;

  const flowerPrices: Record<string, number> = {
    Peonías: 420,
    Orquídeas: 450,
    Ranúnculos: 200,
    Hortensias: 150,
    "Rosas de jardín": 180,
    Alcatraces: 120,
    Tulipanes: 160,
    Sorpréndeme: 400,
    Otra: 250,
  };
  state.flores.forEach((f) => {
    total += flowerPrices[f] ?? 60;
  });

  const vasePrices: Record<string, number> = {
    "Latón dorado": 650,
    "Piedra / travertino": 750,
    "Cristal transparente": 150,
    "Cerámica mate": 250,
    "Barro artesanal": 120,
    "Canasta tejida": 100,
    Sorpréndeme: 300,
    Otra: 300,
  };
  total += vasePrices[state.florero] ?? 0;

  if (
    ["Evento en casa", "Boda o compromiso", "Navidad", "Año Nuevo"].includes(
      state.uso
    )
  ) {
    total *= 1.2;
  }

  if (state.freq !== "Una sola vez") {
    total *= 0.9;
  }

  return Math.round(total / 10) * 10;
}

export function buildFichaSummaryText(
  state: WizardState,
  steps: AtelierStep[]
): string {
  const surprises = steps
    .filter((s) => s.k !== "fin" && isStepSurprise(state, s.k))
    .map((s) => s.n.toLowerCase());

  const pal =
    state.paleta === "Mi propia paleta"
      ? `mi propia paleta (${state.pal.join(", ")})`
      : displayStepValue(state, "paleta");

  const price = calculateWizardPrice(state);

  return `Mi ficha de diseño Muscari Decor: ocasión ${displayStepValue(
    state,
    "uso"
  )} · espacio ${displayStepValue(state, "espacio")} · estilo ${displayStepValue(
    state,
    "estilo"
  )} · paleta ${pal} · flores: ${displayStepValue(
    state,
    "flores"
  )} · forma ${displayStepValue(state, "forma")} · florero ${displayStepValue(
    state,
    "florero"
  )} · aroma ${displayStepValue(state, "aroma")} · ${state.freq}${
    surprises.length
      ? ` · Sorpresa de la diseñadora en: ${surprises.join(", ")}`
      : ""
  }${state.notas ? ` · Notas: ${state.notas}` : ""}. Estimado: ${formatMXN(
    price ?? 0
  )}.`;
}

export function buildStaticDesignerLetter(
  state: WizardState,
  steps: AtelierStep[]
): string {
  const tipFor = (k: AtelierStep["k"]) =>
    isStepSurprise(state, k)
      ? ""
      : findOption(steps, k, k === "flores" || k === "fin" ? "" : state[k])?.t || "";
  const lowerVal = (k: AtelierStep["k"]) =>
    isStepSurprise(state, k) ? null : displayStepValue(state, k).toLowerCase();

  const parts: string[] = [];
  const forma = lowerVal("forma");
  parts.push(forma ? `un arreglo ${forma}` : "un arreglo");
  const paleta = lowerVal("paleta");
  if (paleta) parts.push(`en ${paleta}`);
  if (state.flores.length && !isStepSurprise(state, "flores")) {
    parts.push(`con ${lowerVal("flores")}`);
  }
  const florero = lowerVal("florero");
  if (florero) parts.push(`en un florero de ${florero}`);

  const surprises = steps.filter((s) => s.k !== "fin" && isStepSurprise(state, s.k));
  const uso = lowerVal("uso");
  const espacio = lowerVal("espacio");

  const usoPhrase = uso
    ? uso.startsWith("para ")
      ? `Para ${uso.slice(5).replace(/\bmi\b/g, "tu")}, `
      : `Para ${uso}, `
    : "";

  return `Querida clienta:\n\n${usoPhrase}en tu ${
    espacio || "espacio"
  }, imaginé ${parts.join(" ")}.\n\n${tipFor("espacio")} ${tipFor("paleta")}${
    surprises.length
      ? `\n\nY lo que dejaste en mis manos (${surprises
          .map((s) => s.n.toLowerCase())
          .join(", ")}) lo descubrirás al abrir la puerta.`
      : ""
  }\n\nLo armamos a mano para ti y lo llevamos hasta tu casa.\n\nCon cariño, tu diseñadora de Muscari Decor`;
}

export function buildImagePrompt(state: WizardState): string {
  const cleanVal = (k: AtelierStep["k"]) =>
    isStepSurprise(state, k) ? null : displayStepValue(state, k);

  const pal =
    state.paleta === "Mi propia paleta"
      ? `colores ${state.pal.join(", ")}`
      : cleanVal("paleta")
      ? `paleta ${cleanVal("paleta")}`
      : "paleta elegida por una diseñadora floral experta";

  const forma = cleanVal("forma");
  const flores = cleanVal("flores");
  const florero = cleanVal("florero");
  const espacio = cleanVal("espacio");
  const estilo = cleanVal("estilo");
  const uso = cleanVal("uso");

  return `Fotografía editorial de revista de decoración de lujo, luz natural suave, alta definición. Un arreglo floral ${
    forma ? forma.toLowerCase() : "de diseño"
  }${
    flores ? ` con ${flores.toLowerCase()}` : " con flores de temporada"
  }, en ${pal.toLowerCase()}, ${
    florero
      ? `en un florero de ${florero.toLowerCase()}`
      : "en un florero elegante"
  }, colocado en ${
    espacio ? espacio.toLowerCase() : "una casa"
  } de estilo ${estilo ? estilo.toLowerCase() : "contemporáneo"}${
    uso
      ? `, ambientado ${uso.toLowerCase().startsWith("para ") ? uso.toLowerCase() : `para ${uso.toLowerCase()}`}`
      : ""
  }. Composición cuidada, profundidad de campo, sin texto ni logotipos.`;
}

export function getCartTotals(cart: Record<string, number>) {
  const items = ALL_PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0).map((product) => ({
    product,
    quantity: cart[product.id],
    lineTotal: cart[product.id] * product.price,
  }));
  const count = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.lineTotal, 0);
  return { items, count, subtotal };
}

export interface OrderInput {
  name: string;
  phone: string;
  address: string;
  date: string;
  space: string;
  size: string;
  styleNotes: string;
}

export function validateOrderInput(input: OrderInput): {
  valid: boolean;
  error?: string;
  field?: keyof OrderInput;
  digits: string;
} {
  if (!input.name.trim()) {
    return { valid: false, error: "Por favor escribe tu nombre.", field: "name", digits: "" };
  }
  const digits = input.phone.replace(/\D/g, "");
  if (!digits) {
    return { valid: false, error: "Completa nombre, WhatsApp, colonia y fecha.", field: "phone", digits };
  }
  if (digits.length < 10) {
    return {
      valid: false,
      error: "Revisa tu número de WhatsApp: deben ser al menos 10 dígitos.",
      field: "phone",
      digits,
    };
  }
  if (!input.address.trim()) {
    return { valid: false, error: "Indícanos tu colonia y ciudad de entrega.", field: "address", digits };
  }
  if (!input.date.trim()) {
    return { valid: false, error: "Elige una fecha tentativa de entrega.", field: "date", digits };
  }
  return { valid: true, digits };
}

export function formatWhatsAppOrderText(
  orderRef: string,
  input: OrderInput,
  digits: string,
  cart: Record<string, number>
): string {
  const { items, subtotal } = getCartTotals(cart);
  const lines = [
    `Hola, Muscari Decor. Quiero hacer un encargo (${orderRef}):`,
    "",
    `Nombre: ${input.name.trim()}`,
    `WhatsApp: ${digits}`,
    `Entrega: ${input.address.trim()}, el ${input.date}`,
    `Espacio: ${input.space}`,
    `Tamaño: ${input.size}`,
  ];

  if (input.styleNotes.trim()) {
    lines.push(`Estilo y detalles: ${input.styleNotes.trim()}`);
  }

  if (items.length > 0) {
    lines.push("", "Selección de tienda:");
    items.forEach(({ product, quantity, lineTotal }) => {
      lines.push(`• ${quantity} × ${product.name} (${formatMXN(lineTotal)})`);
    });
    lines.push(`Total tienda: ${formatMXN(subtotal)}`);
  }

  lines.push("", "Te adjunto las fotos de mi espacio por aquí.");
  return lines.join("\n");
}

export interface DesignVisualSpec {
  title: string;
  subtitle: string;
  palette: string[];
  vaseColor: string;
  tall: boolean;
  veiled: boolean;
  details: string[];
  priceLabel: string;
}

export function resolveDesignVisualSpec(
  state: WizardState,
  steps: AtelierStep[]
): DesignVisualSpec {
  const veiled = isStepSurprise(state, "paleta");
  const palette =
    state.paleta === "Mi propia paleta"
      ? state.pal
      : veiled
      ? ["#d8cfc3", "#bfb5a8", "#e9e2d8", "#cfc6b9"]
      : findOption(steps, "paleta", state.paleta)?.c ?? [
          "#f28aa8",
          "#ffffff",
          "#f7c6a3",
          "#7a1e2e",
        ];

  const vaseColor = isStepSurprise(state, "florero")
    ? "#bfb5a8"
    : findOption(steps, "florero", state.florero)?.col ?? "#c97b5a";

  const tall = Boolean(findOption(steps, "forma", state.forma)?.alto);
  const price = calculateWizardPrice(state);

  const usoLabel = displayStepValue(state, "uso") || "Diseño a la medida";
  const espacioLabel = displayStepValue(state, "espacio") || "Tu casa";
  const floresLabel = displayStepValue(state, "flores") || "Selección de temporada";
  const floreroLabel = displayStepValue(state, "florero") || "Florero artesanal";

  return {
    title: usoLabel,
    subtitle: `${espacioLabel}${state.estilo ? ` · ${displayStepValue(state, "estilo")}` : ""}`,
    palette,
    vaseColor,
    tall,
    veiled,
    details: [
      `Flores: ${floresLabel}`,
      `Base: ${floreroLabel}`,
      `Entrega: ${state.freq}`,
    ],
    priceLabel: price
      ? state.freq !== "Una sola vez"
        ? `Estimado: ${formatMXN(price)} / entrega`
        : `Estimado desde ${formatMXN(price)}`
      : "Cotización personalizada",
  };
}
