import { GenerateContentResponse, GoogleGenAI } from "@google/genai";
export {
  FALLBACK_LESSON,
  FALLBACK_SENTENCES_POOL,
  FALLBACK_WORDS_POOL,
  OFFLINE_DICTIONARY,
} from "../data/serverFallbacks.js";

export interface MultiTurnHistoryEntry {
  sender?: string;
  role?: string;
  text?: string;
  english?: string;
  pinyin?: string;
}

interface ContentTurn {
  role: "user" | "model";
  parts: Array<{ text: string }>;
}

type GenerateContentParamsWithoutModel = Omit<
  Parameters<GoogleGenAI["models"]["generateContent"]>[0],
  "model"
>;

export const getAiClient = (): GoogleGenAI | null => {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    ""
  ).trim();

  return apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      })
    : null;
};

export function parseJsonResponse<T = unknown>(text: string): T {
  if (!text) throw new Error("Empty response from model");
  const clean = text.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();
  const braceIdx = clean.indexOf("{");
  const bracketIdx = clean.indexOf("[");
  const isObj = braceIdx !== -1 && (bracketIdx === -1 || braceIdx < bracketIdx);
  const start = isObj ? braceIdx : bracketIdx;
  const end = isObj ? clean.lastIndexOf("}") : clean.lastIndexOf("]");
  return JSON.parse(start !== -1 && end > start ? clean.slice(start, end + 1) : clean) as T;
}

function appendTurn(contents: ContentTurn[], role: "user" | "model", text: string): void {
  const lastTurn = contents[contents.length - 1];
  if (lastTurn && lastTurn.role === role) {
    lastTurn.parts[0].text += `\n${text}`;
    return;
  }
  contents.push({ role, parts: [{ text }] });
}

export function formatMultiTurnContents(
  history: MultiTurnHistoryEntry[],
  currentMessage: string
): ContentTurn[] {
  const contents: ContentTurn[] = [];

  const rawTurns = history
    .map((item) => {
      const isUser = item.sender === "user" || item.role === "user";
      const role: "user" | "model" = isUser ? "user" : "model";
      const text = (item.text || item.english || item.pinyin || "").trim();
      return { role, text };
    })
    .filter((item) => item.text.length > 0);

  const firstUserIndex = rawTurns.findIndex((t) => t.role === "user");
  const validTurns = firstUserIndex >= 0 ? rawTurns.slice(firstUserIndex) : [];

  for (const turn of validTurns) {
    appendTurn(contents, turn.role, turn.text);
  }

  const cleanCurrent = currentMessage.trim() || "Hello";
  appendTurn(contents, "user", cleanCurrent);

  return contents;
}

function extractErrorDetails(err: unknown): { status: number; message: string } {
  if (typeof err === "object" && err !== null) {
    const status = "status" in err && typeof err.status === "number" ? err.status : 0;
    const message =
      "message" in err && typeof err.message === "string" ? err.message : String(err);
    return { status, message };
  }
  return { status: 0, message: String(err ?? "") };
}

function isRetryableTransientError(status: number, message: string): boolean {
  return (
    [429, 503].includes(status) ||
    /503|high demand|quota|UNAVAILABLE|RESOURCE_EXHAUSTED/i.test(message)
  );
}

function isModelFallbackError(status: number, message: string): boolean {
  return (
    status === 404 ||
    isRetryableTransientError(status, message) ||
    /NOT_FOUND|not found|unsupported|available/i.test(message)
  );
}

function sanitizeConfigForModel(
  config: GenerateContentParamsWithoutModel["config"],
  model: string
): GenerateContentParamsWithoutModel["config"] {
  if (!config || !model.startsWith("gemini-4-")) {
    return config;
  }
  const {
    temperature: _t,
    topP: _tp,
    topK: _tk,
    candidateCount: _cc,
    ...cleanConfig
  } = config;
  return cleanConfig;
}

async function invokeModelAttempt(
  ai: GoogleGenAI,
  params: GenerateContentParamsWithoutModel,
  model: string
): Promise<GenerateContentResponse> {
  const sanitizedConfig = sanitizeConfigForModel(params.config, model);
  try {
    return await ai.models.generateContent({
      ...params,
      ...(sanitizedConfig ? { config: sanitizedConfig } : {}),
      model,
    });
  } catch (err: unknown) {
    if (!sanitizedConfig?.thinkingConfig) {
      throw err;
    }
    const { thinkingConfig: _removed, ...restConfig } = sanitizedConfig;
    return await ai.models.generateContent({
      ...params,
      config: restConfig,
      model,
    });
  }
}

export async function generateContentWithFallback(
  ai: GoogleGenAI | null,
  params: GenerateContentParamsWithoutModel
): Promise<GenerateContentResponse> {
  if (!ai) {
    throw new Error("No Gemini API Key provided");
  }

  const models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
  let lastError: unknown = null;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await invokeModelAttempt(ai, params, model);
      } catch (err: unknown) {
        lastError = err;
        const { status, message } = extractErrorDetails(err);

        if (isRetryableTransientError(status, message) && attempt === 0) {
          await new Promise<void>((resolve) =>
            setTimeout(resolve, 350 + Math.random() * 250)
          );
          continue;
        }

        if (isModelFallbackError(status, message)) {
          break;
        }

        throw err;
      }
    }
  }
  throw lastError || new Error("All model fallbacks exhausted");
}
