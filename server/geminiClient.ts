import { reserveNvidiaRequest } from "./nvidiaLimit.js";
import { GoogleGenAI } from "@google/genai";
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

// Audio and live sessions still require a genuine Gemini client.
export function getTextClient() {
  return getAiClient() ?? (process.env.NVIDIA_API_KEY?.trim() ? "nvidia" as const : null);
}

function textMessages(contents: unknown) {
  if (typeof contents === "string") return [{ role: "user", content: contents }];
  if (!Array.isArray(contents) || !contents.length) return null;
  const messages: {role: string; content: string}[] = [];
  for (const turn of contents) {
    if (!Array.isArray(turn?.parts) || !turn.parts.length ||
        !turn.parts.every((part: {text?: string}) => typeof part?.text === "string")) return null;
    messages.push({
      role: turn.role === "model" ? "assistant" : "user",
      content: turn.parts.map((part: {text: string}) => part.text).join("\n"),
    });
  }
  return messages;
}

async function stepText(key: string, params: GenerateContentParamsWithoutModel,
                        messages: NonNullable<ReturnType<typeof textMessages>>, timeout: number) {
  const schema = params.config?.responseSchema as {required?: string[]} | undefined;
  const system = [params.config?.systemInstruction, "Return only valid JSON, without Markdown or reasoning.",
    schema ? "Follow this schema: " + JSON.stringify(schema) : ""].filter(Boolean).join("\n");
  const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(timeout),
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      model: "stepfun-ai/step-5-preview", stream: false, max_tokens: 4096,
      messages: [{ role: "system", content: system }, ...messages],
    }),
  });
  if (!response.ok) throw new Error("HTTP " + response.status);
  const choice = (await response.json()).choices?.[0];
  if (choice?.finish_reason === "length" || typeof choice?.message?.content !== "string")
    throw new Error("Incomplete response");
  const raw = choice.message.content.replace(/^\s*<think>[\s\S]*?<\/think>/i, "").trim();
  const data = JSON.parse(raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
  const wantsArray = typeof params.contents === "string" && params.contents.includes("Return a JSON array");
  if (!data || typeof data !== "object" || Array.isArray(data) !== wantsArray ||
      !Object.keys(data).length || data.error ||
      schema?.required?.some(field => data[field] == null || data[field] === "")) {
    throw new Error("Unexpected JSON shape");
  }
  return { text: JSON.stringify(data) };
}

export async function generateContentWithFallback(
  ai: GoogleGenAI | "nvidia" | null,
  params: GenerateContentParamsWithoutModel
): Promise<{text?: string}> {
  const gemini = ai === "nvidia" ? null : ai;
  const key = process.env.NVIDIA_API_KEY?.trim();
  const messages = textMessages(params.contents);
  const deadline = Date.now() + 21000;
  if (key && messages) {
    try {
      if (await reserveNvidiaRequest()) {
        return await stepText(key, params, messages, gemini ? 11000 : 21000);
      }
      if (!gemini) throw new Error("NVIDIA rate limit reached");
    } catch (err) {
      const status = err instanceof Error && /^HTTP \d{3}$/.test(err.message) ? err.message :
        err instanceof Error ? err.name : "unknown";
      console.warn("NVIDIA text request failed", status, { fallback: Boolean(gemini) });
      if (!gemini) throw new Error("NVIDIA text request failed");
    }
  }
  if (!gemini) throw new Error("No compatible AI provider configured");
  const remaining = Math.max(1, deadline - Date.now());
  return gemini.models.generateContent({
    ...params,
    model: "gemini-3.1-flash-lite",
    config: { ...params.config, abortSignal: AbortSignal.timeout(remaining),
              httpOptions: { timeout: remaining } },
  });
}
