import {
  generateGeminiText,
  geminiErrorResponse,
  type GeminiEnvironment,
} from "./_lib/gemini";

const responseSchema = {
  type: "OBJECT",
  properties: {
    titulo: { type: "STRING", description: "Nombre editorial del arreglo (máx 6 palabras)" },
    resumen: { type: "STRING", description: "1-2 frases sobre lo observado en el espacio y la idea central" },
    paleta: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          nombre: { type: "STRING" },
          hex: { type: "STRING", description: "Código hexadecimal #rrggbb" },
        },
        required: ["nombre", "hex"],
      },
      description: "4 o 5 colores armónicos para las flores",
    },
    flores: {
      type: "ARRAY",
      items: { type: "STRING" },
      description: "4 a 6 variedades de flores y follaje con su color",
    },
    florero: { type: "STRING", description: "Tipo, material y color del florero" },
    color_florero: { type: "STRING", description: "Código hexadecimal #rrggbb del florero" },
    alto: { type: "BOOLEAN", description: "true si es un arreglo alto o vertical, false si es bajo" },
    tamano: { type: "STRING", description: "Medidas aproximadas en cm" },
    precio_min: { type: "NUMBER", description: "Precio mínimo estimado en MXN" },
    precio_max: { type: "NUMBER", description: "Precio máximo estimado en MXN" },
    por_que: { type: "STRING", description: "1-2 frases explicando por qué armoniza con sus muebles y luz" },
  },
  required: [
    "titulo",
    "resumen",
    "paleta",
    "flores",
    "florero",
    "color_florero",
    "alto",
    "tamano",
    "precio_min",
    "precio_max",
    "por_que",
  ],
};

interface AnalyzeRequest {
  imageBase64?: unknown;
  mimeType?: unknown;
  place?: unknown;
  budget?: unknown;
  preference?: unknown;
}

export const onRequestPost = async ({
  request,
  env,
}: {
  request: Request;
  env: GeminiEnvironment;
}): Promise<Response> => {
  let body: AnalyzeRequest;
  try {
    body = (await request.json()) as AnalyzeRequest;
  } catch {
    return Response.json(
      { error: "Por favor sube una fotografía válida de tu espacio." },
      { status: 400 }
    );
  }

  const { imageBase64, mimeType, place, budget, preference } = body ?? {};
  if (!imageBase64 || typeof imageBase64 !== "string") {
    return Response.json(
      { error: "Por favor sube una fotografía válida de tu espacio." },
      { status: 400 }
    );
  }

  const safeMime =
    typeof mimeType === "string" && mimeType.startsWith("image/")
      ? mimeType
      : "image/jpeg";
  const prompt = `Eres la diseñadora floral principal de "Muscari Decor" (muscari.mx), un estudio en México de decoración floral de lujo a domicilio. La clienta envió una foto del espacio donde desea un arreglo.
Lugar elegido: ${String(place || "Mesa del comedor")}.
Presupuesto aproximado: ${String(budget || "$700 a $1,500")} MXN.
Preferencias o restricciones: ${String(preference || "ninguna")}.

Observa con ojo editorial los colores dominantes, materiales (madera, mármol, travertino, metal, cerámica, lino), iluminación y estilo del espacio. Propón UN arreglo floral que dialogue con sus muebles y paleta, realista para elaborar y entregar en México dentro del presupuesto indicado.
Si la foto no muestra un espacio de hogar claro, propón una composición versátil de temporada y menciónalo amablemente en "resumen".
Responde en español de México, tuteando, con voz pausada y refinada de revista de decoración.`;

  try {
    const rawText = await generateGeminiText(
      env,
      {
        parts: [
          { inlineData: { mimeType: safeMime, data: imageBase64 } },
          { text: prompt },
        ],
      },
      responseSchema
    );
    if (!rawText) {
      return Response.json(
        { error: "No recibimos respuesta del estudio de diseño. Intenta nuevamente." },
        { status: 502 }
      );
    }

    try {
      return Response.json({ proposal: JSON.parse(rawText) });
    } catch {
      return Response.json(
        { error: "No recibimos una propuesta válida del estudio de diseño. Intenta nuevamente." },
        { status: 502 }
      );
    }
  } catch (error: unknown) {
    return geminiErrorResponse(
      error,
      "No pudimos analizar la fotografía ahora mismo. Intenta con otra foto o continúa con tu pedido por WhatsApp.",
      "El análisis automático con IA requiere configurar GEMINI_API_KEY en Cloudflare. Puedes continuar con tu pedido abajo y te atendemos por WhatsApp."
    );
  }
};
