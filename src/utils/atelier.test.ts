import test from "node:test";
import assert from "node:assert/strict";
import {
  buildFichaSummaryText,
  buildImagePrompt,
  buildStaticDesignerLetter,
  calculateWizardPrice,
  createBlankWizardState,
  displayStepValue,
  formatMXN,
  formatWhatsAppOrderText,
  getAtelierStepsForMonth,
  getCartTotals,
  isStepDone,
  resolveDesignVisualSpec,
  sanitizeHex,
  validateOrderInput,
} from "./atelier";

test("formatMXN formats Mexican pesos without decimals", () => {
  assert.equal(formatMXN(890), "$890");
  assert.equal(formatMXN(12900.4), "$12,900");
});

test("sanitizeHex validates 6-digit hex and falls back safely", () => {
  assert.equal(sanitizeHex(" #7a1e2e ", "#000000"), "#7a1e2e");
  assert.equal(sanitizeHex("not-a-color", "#c97b5a"), "#c97b5a");
});

test("occasion sorting puts Para decorar mi espacio first, then December seasonal occasions", () => {
  const stepsDec = getAtelierStepsForMonth(12);
  const usoDec = stepsDec[0].o ?? [];
  assert.equal(usoDec[0].v, "Para decorar mi espacio");
  assert.equal(usoDec[0].priority, true);
  assert.ok(usoDec.slice(1, 3).every((o) => o.tag === true));
  assert.ok(usoDec.slice(1, 3).some((o) => o.v === "Navidad"));
});

test("calculateWizardPrice computes base + flowers + vase + event + subscription discount", () => {
  const state = createBlankWizardState();
  assert.equal(calculateWizardPrice(state), null);

  state.forma = "Bajo y redondo"; // 850
  state.flores = ["Peonías"]; // +420 => 1270
  state.florero = "Barro artesanal"; // +120 => 1390
  state.uso = "Para decorar mi espacio"; // x1
  state.freq = "Una sola vez"; // x1
  assert.equal(calculateWizardPrice(state), 1390);

  state.uso = "Navidad"; // x1.2 => 1668 -> 1670
  assert.equal(calculateWizardPrice(state), 1670);

  state.freq = "Cada semana"; // x0.9 => 1668 * 0.9 = 1501.2 -> 1500
  assert.equal(calculateWizardPrice(state), 1500);
});

test("isStepDone enforces non-empty Otra text when Otra is chosen", () => {
  const steps = getAtelierStepsForMonth(12);
  const usoStep = steps[0];
  const state = createBlankWizardState();
  assert.equal(isStepDone(state, usoStep), false);

  state.uso = "Otra";
  assert.equal(isStepDone(state, usoStep), false);

  state.otra.uso = "Cena de graduación";
  assert.equal(isStepDone(state, usoStep), true);
  assert.equal(displayStepValue(state, "uso"), "Cena de graduación");
});

test("designer letter and prompt keep Sorpréndeme selections unspoiled", () => {
  const steps = getAtelierStepsForMonth(12);
  const state = createBlankWizardState();
  state.uso = "Para decorar mi espacio";
  state.espacio = "Mesa del comedor";
  state.estilo = "Japandi";
  state.paleta = "Sorpréndeme";
  state.flores = ["Orquídeas"];
  state.forma = "Bajo y redondo";
  state.florero = "Piedra / travertino";
  state.aroma = "Sin aroma";

  const letter = buildStaticDesignerLetter(state, steps);
  assert.match(letter, /Para decorar tu espacio,/);
  assert.doesNotMatch(letter, /Para para/i);
  assert.match(letter, /lo descubrirás al abrir la puerta/i);
  assert.match(letter, /Muscari Decor/);

  const summary = buildFichaSummaryText(state, steps);
  assert.match(summary, /Sorpresa de la diseñadora en: paleta/);

  const prompt = buildImagePrompt(state);
  assert.match(prompt, /orquídeas/);
  assert.match(prompt, /ambientado para decorar mi espacio/);
  assert.doesNotMatch(prompt, /para para/i);
  assert.match(prompt, /paleta elegida por una diseñadora floral experta/);
});

test("getCartTotals sums multiple items accurately", () => {
  const totals = getCartTotals({ comedor: 2, cocina: 1 });
  assert.equal(totals.count, 3);
  assert.equal(totals.subtotal, 890 * 2 + 650);
});

test("validateOrderInput rejects missing or short phone numbers and formats WhatsApp text", () => {
  const bad = validateOrderInput({
    name: "Ana",
    phone: "55123",
    address: "Roma Norte",
    date: "2026-12-10",
    space: "Mesa del comedor",
    size: "Mediano",
    styleNotes: "",
  });
  assert.equal(bad.valid, false);
  assert.equal(bad.field, "phone");

  const good = validateOrderInput({
    name: "Ana Sofía",
    phone: "(55) 1234-5678",
    address: "Roma Norte, CDMX",
    date: "2026-12-10",
    space: "Mesa del comedor",
    size: "Mediano (25 a 45 cm)",
    styleNotes: "Tonos vino y marfil",
  });
  assert.equal(good.valid, true);
  assert.equal(good.digits, "5512345678");

  const msg = formatWhatsAppOrderText(
    "MD-1042",
    {
      name: "Ana Sofía",
      phone: "(55) 1234-5678",
      address: "Roma Norte, CDMX",
      date: "2026-12-10",
      space: "Mesa del comedor",
      size: "Mediano (25 a 45 cm)",
      styleNotes: "Tonos vino y marfil",
    },
    good.digits,
    { comedor: 1 }
  );
  assert.match(msg, /Muscari Decor/);
  assert.match(msg, /MD-1042/);
  assert.match(msg, /1 × Centro de mesa Comedor \(\$890\)/);
  assert.match(msg, /Total tienda: \$890/);
});

test("resolveDesignVisualSpec maps wizard choices to visual image spec", () => {
  const steps = getAtelierStepsForMonth(12);
  const state = createBlankWizardState();
  state.uso = "Aniversario";
  state.espacio = "Recibidor / entrada";
  state.estilo = "Clásico elegante";
  state.paleta = "Joya profunda";
  state.flores = ["Orquídeas", "Rosas de jardín"];
  state.forma = "Alto y escultural";
  state.florero = "Latón dorado";

  const spec = resolveDesignVisualSpec(state, steps);
  assert.equal(spec.title, "Aniversario");
  assert.equal(spec.tall, true);
  assert.equal(spec.veiled, false);
  assert.equal(spec.vaseColor, "#c9a35c");
  assert.deepEqual(spec.palette, ["#7a1f3d", "#4b2a5c", "#1f5c4a", "#c9a35c"]);
  assert.match(spec.priceLabel, /Estimado desde/);
});
