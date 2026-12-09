import {
  generateGeminiText,
  geminiErrorResponse,
  type GeminiEnvironment,
} from "./_lib/gemini";

interface LetterRequest {
  summary?: unknown;
}

export const onRequestPost = async ({
  request,
  env,
}: {
  request: Request;
  env: GeminiEnvironment;
}): Promise<Response> => {
  let body: LetterRequest;
  try {
    body = (await request.json()) as LetterRequest;
  } catch {
    return Response.json(
      { error: "Falta el resumen de la ficha de diseño." },
      { status: 400 }
    );
  }

  const { summary } = body ?? {};
  if (!summary || typeof summary !== "string") {
    return Response.json(
      { error: "Falta el resumen de la ficha de diseño." },
      { status: 400 }
    );
  }

  try {
    const letter = await generateGeminiText(
      env,
      `Eres la diseñadora floral de "Muscari Decor" (muscari.mx, decoración floral de lujo a domicilio en México). Escribe una carta breve, cálida y editorial (90 a 130 palabras), tuteando, en español de México, dirigida a una clienta que diseñó este arreglo:
${summary}

Explica por qué sus elecciones funcionan juntas en su espacio y para su ocasión, y comparte un cuidado práctico para prolongar su frescura.
MUY IMPORTANTE: Si la clienta dejó algún punto como "Sorpresa de la diseñadora", NO lo reveles ni inventes detalles concretos sobre ese punto; solo insinúa con emoción que lo descubrirá al recibir su arreglo.
Firma al final como "Con cariño, tu diseñadora de Muscari Decor". Entrega únicamente el texto de la carta, sin títulos ni formato markdown.`
    );

    if (!letter) {
      return Response.json({ error: "No se pudo redactar la carta." }, { status: 502 });
    }

    return Response.json({ letter });
  } catch (error: unknown) {
    return geminiErrorResponse(
      error,
      "No se pudo generar la carta personalizada en este momento.",
      "GEMINI_API_KEY_MISSING"
    );
  }
};
