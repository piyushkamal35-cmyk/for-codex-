import { audioService } from "./services/audioService";
import { hasBackend, isAndroidApp, resolveApiUrl } from "./utils/apiUrl";
import { findBundledWord } from "./utils/bundledVocabulary";
import type { LessonContent } from "./components/dailyLesson/types";
import type { RoleplayMessage, RoleplayEvaluation } from "./types/roleplay";

async function postJson<T>(url: string, body: unknown, fallbackError: string): Promise<T> {
  if (!hasBackend()) throw new Error("This feature needs a PinyinPal server connection.");
  const signal = typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
    ? AbortSignal.timeout(25000)
    : undefined;

  let response: Response;
  try {
    response = await fetch(resolveApiUrl(url), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch {
    throw new Error(signal?.aborted
      ? "The PinyinPal server took too long. Please try again later."
      : "Couldn’t reach the PinyinPal server. Check your connection.");
  }

  if (!response.ok) {
    if (response.status >= 500) throw new Error("The PinyinPal server is unavailable. Please try again later.");
    const errorBody = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(errorBody?.error || fallbackError);
  }

  return response.json() as Promise<T>;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Failed to read audio data"));
        return;
      }
      resolve(reader.result.split(",")[1] || reader.result);
    };
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read audio blob"));
    reader.readAsDataURL(blob);
  });
}

class GeminiService {
  public clearAudioCache(): void {
    audioService.clearAudioCache();
  }

  async preloadAudio(text: string, lang = "zh-CN", voice?: string): Promise<string | null> {
    return audioService.preloadAudio(text, lang, voice);
  }

  preloadWords(words: (string | { hanzi?: string })[], lang = "zh-CN", voice?: string): void {
    audioService.preloadWords(words, lang, voice);
  }

  cancelSpeech(): void {
    audioService.cancelSpeech();
  }

  async speak(text: string, lang = "zh-CN", rate = 0.9, voice?: string): Promise<void> {
    return audioService.speak(text, lang, rate, voice);
  }

  async translateWord(
    english: string,
  ): Promise<{
    english?: string;
    hanzi: string;
    pinyin: string;
    isSentence?: boolean;
    example?: string;
    memorizationTip?: string;
  }> {
    if (isAndroidApp || !navigator.onLine) {
      const match = findBundledWord(english);
      if (match) return match;
      if (!hasBackend() || !navigator.onLine) {
        throw new Error("This word isn’t in the offline dictionary. Try Discover for more words.");
      }
    }
    return postJson("/api/translate", { english }, "Failed to translate word");
  }

  async generateRandomWords(
    count = 20,
    existingWords: string[] = [],
  ): Promise<{ english: string; hanzi: string; pinyin: string; example?: string; memorizationTip?: string }[]> {
    return postJson(
      "/api/generate-words",
      { count, existingWords },
      "Failed to generate random words",
    );
  }

  async generateRandomSentences(
    count = 20,
    existingSentences: string[] = [],
  ): Promise<{ english: string; hanzi: string; pinyin: string; example?: string; memorizationTip?: string }[]> {
    return postJson(
      "/api/generate-sentences",
      { count, existingSentences },
      "Failed to generate random sentences",
    );
  }

  async enrichWord(
    hanzi: string,
    pinyin: string,
    english: string,
  ): Promise<{ example: string; memorizationTip: string }> {
    if (!hasBackend() || !navigator.onLine) {
      const match = findBundledWord(hanzi);
      return { example: match?.example || "", memorizationTip: match?.memorizationTip || "" };
    }
    return postJson(
      "/api/enrich-word",
      { hanzi, pinyin, english },
      "Failed to enrich word",
    );
  }

  async generateDailyLesson(
    unmasteredWords: string[] = [],
    masteredWords: string[] = [],
    options?: { targetDate?: string; source?: string },
  ): Promise<LessonContent> {
    return postJson<LessonContent>(
      "/api/daily-lesson",
      {
        unmasteredWords,
        masteredWords,
        targetDate: options?.targetDate,
        source: options?.source,
      },
      "Failed to generate lesson",
    );
  }

  async createPinyinChat(
    mode: "tutor" | "conversation" | "quiz" = "tutor",
  ): Promise<string> {
    const data = await postJson<{ sessionId: string }>(
      "/api/chat/init",
      { mode },
      "Failed to initialize chat",
    );
    return data.sessionId;
  }

  async sendChatMessage(
    sessionId: string,
    message: string,
    history: Array<Record<string, unknown>> = [],
  ): Promise<{
    userPinyin?: string;
    pinyin: string;
    hanzi?: string;
    english: string;
    correction: string | null;
    suggestion: string | null;
    suggestedReplies?: string[];
  }> {
    return postJson(
      "/api/chat/message",
      { sessionId, message, history },
      "Failed to send chat message",
    );
  }

  async sendVocabBotMessage(
    message: string,
    history: Array<Record<string, unknown>> = [],
    existingWords: string[] = [],
  ): Promise<{
    pinyin: string;
    hanzi?: string;
    english: string;
    proposedWord?: {
      english: string;
      hanzi: string;
      pinyin: string;
      example?: string;
      memorizationTip?: string;
    } | null;
    suggestedReplies?: string[];
  }> {
    return postJson(
      "/api/vocab-bot/message",
      { message, history, existingWords },
      "Failed to send message to Vocab Bot",
    );
  }

  async assessPronunciation(
    userBlob: Blob,
    targetHanzi: string,
    targetPinyin: string,
  ): Promise<{ rating: "Good" | "Fair" | "Try Again"; tip: string }> {
    const userBase64 = await blobToBase64(userBlob);
    return postJson(
      "/api/assess-pronunciation",
      {
        userBase64,
        mimeType: userBlob.type || "audio/webm",
        targetHanzi,
        targetPinyin,
      },
      "Failed to assess pronunciation",
    );
  }

  async sendRoleplayTurn(params: {
    scenarioId: string;
    scenarioTitle: string;
    characterName: string;
    characterRole: string;
    objective: string;
    message: string;
    history: RoleplayMessage[] | Record<string, unknown>[];
    turnCount: number;
  }): Promise<{
    userSpoken: string;
    hanzi: string;
    pinyin: string;
    english: string;
    correction: string | null;
    suggestion: string | null;
    suggestedReplies: { hanzi: string; pinyin: string; english: string }[];
    isGoalAchieved: boolean;
    evaluation: RoleplayEvaluation | null;
  }> {
    return postJson("/api/roleplay/turn", params, "Failed to send roleplay turn");
  }
}

export const geminiService = new GeminiService();
