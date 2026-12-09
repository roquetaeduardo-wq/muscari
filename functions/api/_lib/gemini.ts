export interface GeminiEnvironment {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

export class GeminiApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "GeminiApiError";
  }
}

export async function generateGeminiText(
  env: GeminiEnvironment,
  contents: unknown,
  responseSchema?: Record<string, unknown>
): Promise<string> {
  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiApiError(503, "GEMINI_API_KEY_MISSING");
  }

  const model = env.GEMINI_MODEL || "gemini-2.5-flash";
  const config = responseSchema
    ? { responseMimeType: "application/json", responseSchema }
    : undefined;
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({ contents, ...(config ? { generationConfig: config } : {}) }),
    }
  );

  let data: GeminiResponse;
  try {
    data = (await response.json()) as GeminiResponse;
  } catch {
    throw new GeminiApiError(response.status, "Gemini devolvió una respuesta no válida.");
  }

  if (!response.ok) {
    throw new GeminiApiError(
      response.status,
      data.error?.message || "Error al solicitar contenido a Gemini."
    );
  }

  return (
    data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? ""
  );
}

export function geminiErrorResponse(
  error: unknown,
  fallbackMessage: string,
  missingKeyMessage: string
): Response {
  if (error instanceof GeminiApiError && error.status === 503) {
    return Response.json({ error: missingKeyMessage }, { status: 503 });
  }

  if (error instanceof GeminiApiError && error.status === 429) {
    return Response.json(
      { error: "Hay muchas consultas en este momento. Intenta de nuevo en un minuto." },
      { status: 429 }
    );
  }

  console.error("Error en Gemini Function:", error);
  return Response.json({ error: fallbackMessage }, { status: 500 });
}
