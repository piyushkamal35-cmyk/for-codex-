import { Router, Request, Response } from "express";
import { pinyin } from "pinyin-pro";
import {
  getTextClient,
  generateContentWithFallback,
  parseJsonResponse,
  FALLBACK_WORDS_POOL,
  FALLBACK_SENTENCES_POOL,
} from "../geminiClient.js";

const router = Router();

const VOCAB_TOPICS = [
  "cooking and kitchen items",
  "commuting and transportation",
  "office and work life",
  "shopping and groceries",
  "emotions and feelings",
  "weather and seasons",
  "hobbies and free time",
  "health and body parts",
  "technology and internet",
  "family and relationships",
  "clothing and fashion",
  "home and furniture",
  "travel and vacations",
  "food and restaurants",
  "school and education",
  "daily routines and habits",
  "nature and outdoors",
  "sports and fitness",
  "money and banking",
  "entertainment and media",
  "personal hygiene",
  "cleaning and chores",
  "socializing and friends",
  "emergencies and help",
];

const SENTENCE_THEMES = [
  "greetings and polite introductions (e.g., meeting someone for the first time)",
  "ordering food and drinks at a restaurant or coffee shop",
  "asking for directions and taking public transport (metro, taxi, bus)",
  "shopping, asking for prices, and bargaining politely",
  "daily casual conversation with friends and coworkers",
  "talking about weather, weekend plans, and hobbies",
  "expressing gratitude, apologies, and polite responses",
  "simple questions in daily life (where, when, how much, what)",
  "emergencies, asking for help, and basic health/feeling statements",
  "hotel check-in, appointments, and daily routines",
];

type GenerateWordsBody = {
  count?: unknown;
  existingWords?: unknown;
};

type GenerateSentencesBody = {
  count?: unknown;
  existingSentences?: unknown;
};

type GeneratedItem = {
  english?: string;
  hanzi?: string;
  pinyin?: string;
  example?: string;
  memorizationTip?: string;
};

type NormalizedSentenceItem = GeneratedItem & {
  hanzi: string;
  english: string;
  pinyin: string;
  example: string;
};

const pickRandom = (arr: readonly string[], n = 3): string =>
  [...arr].sort(() => 0.5 - Math.random()).slice(0, n).join(", ");

const parseRequestedCount = (raw: unknown, fallback = 20): number => {
  if (typeof raw !== "number" || !Number.isFinite(raw) || raw <= 0) {
    return fallback;
  }
  return Math.min(100, Math.floor(raw));
};

const cleanExclusions = (list: unknown): string[] =>
  Array.isArray(list)
    ? list
        .filter((w): w is string => typeof w === "string")
        .map((w) => w.trim())
        .filter((w) => w.length > 0)
        .slice(0, 200)
    : [];

const normZh = (s: string): string =>
  s.trim().replace(/[！!？?。，,]/g, "").toLowerCase();

const getErrorStatus = (error: unknown): number | undefined => {
  if (typeof error === "object" && error !== null && "status" in error) {
    return typeof error.status === "number" ? error.status : undefined;
  }
  return undefined;
};

const sampleFallback = <T,>(
  pool: readonly T[],
  count: number,
  filterFn: (item: T) => boolean
): T[] => {
  const filtered = pool.filter(filterFn);
  const source = filtered.length >= count ? filtered : pool;
  return [...source].sort(() => Math.random() - 0.5).slice(0, count);
};

const normalizeGeneratedSentence = (item: GeneratedItem): NormalizedSentenceItem | null => {
  if (!item.hanzi || !item.english) {
    return null;
  }
  const pinyinStr = item.pinyin?.trim() || pinyin(item.hanzi, { toneType: "symbol" }) || "";
  let exampleStr = item.example?.trim() || "";
  if (!exampleStr) {
    exampleStr = `${pinyinStr} (${item.english})`;
  } else if (!exampleStr.includes("(") && !exampleStr.includes("（")) {
    exampleStr = `${pinyinStr} (${exampleStr})`;
  }

  return {
    ...item,
    hanzi: item.hanzi,
    english: item.english,
    pinyin: pinyinStr,
    example: exampleStr,
  };
};

router.post("/generate-words", async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as GenerateWordsBody;
  const count = parseRequestedCount(body.count);
  const excludedList = cleanExclusions(body.existingWords);
  const existingSet = new Set(excludedList.map((w) => w.toLowerCase()));

  try {
    const ai = getTextClient();
    const selectedTopics = pickRandom(VOCAB_TOPICS);

    const exclusionPrompt = excludedList.length > 0
      ? `\nCRITICAL DEDUPLICATION RULE: The user already knows or has queued the following words. You MUST NOT generate ANY of these words or their direct translations:\n[${excludedList.join(", ")}]\nEnsure every single generated word is completely unique, fresh, and NOT in this list.`
      : "";

    const response = await generateContentWithFallback(ai, {
      contents: `Generate a list of ${count} unique, high-frequency Mandarin Chinese words used in daily life.
Focus on these topics: ${selectedTopics}.
Ensure the words are practical, conversational, and commonly used by native speakers every day.${exclusionPrompt}
Return a JSON array of objects where each object has:
- "english": string
- "hanzi": string
- "pinyin": string
- "example": string (A practical conversational example sentence in Pinyin and English, e.g. "Wǒ yòng zhège yìngyòng. (I use this app.)")
- "memorizationTip": string (A short, helpful 1-sentence mnemonic or tonal tip for beginners)`,
      config: {
        systemInstruction:
          "You are a Chinese language vocabulary generator. Output ONLY a valid JSON array. Strictly avoid any words in the exclusion list.",
        responseMimeType: "application/json",
        temperature: 0.75,
      },
    });

    const parsed = parseJsonResponse<GeneratedItem[]>(response.text || "");
    if (Array.isArray(parsed)) {
      const filtered = parsed.filter(
        (item): item is GeneratedItem & { hanzi: string; english: string } =>
          typeof item?.hanzi === "string" &&
          typeof item?.english === "string" &&
          !existingSet.has(item.hanzi.trim().toLowerCase()) &&
          !existingSet.has(item.english.trim().toLowerCase())
      );
      return res.json(filtered.length > 0 ? filtered.slice(0, count) : parsed.slice(0, count));
    }

    return res.json(parsed);
  } catch (error: unknown) {
    const status = getErrorStatus(error);
    console.info("Using resilient vocabulary fallback pool:", status || "offline/quota");
    const selected = sampleFallback(
      FALLBACK_WORDS_POOL,
      count,
      (item) => !existingSet.has(item.hanzi.toLowerCase()) && !existingSet.has(item.english.toLowerCase())
    );
    return res.json(selected);
  }
});

router.post("/generate-sentences", async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as GenerateSentencesBody;
  const count = parseRequestedCount(body.count);
  const excludedList = cleanExclusions(body.existingSentences);

  try {
    const ai = getTextClient();
    const selectedThemes = pickRandom(SENTENCE_THEMES);

    const exclusionPrompt = excludedList.length > 0
      ? `\nCRITICAL DEDUPLICATION RULE: The user already has the following sentences in their database. You MUST NOT generate exact duplicates of any of these complete sentences:\n[${excludedList.join("; ")}]\n(Note: Individual words and vocabulary CAN be reused in different sentence structures, but the full sentence statement must be completely new and not an exact duplicate).`
      : "";

    const response = await generateContentWithFallback(ai, {
      contents: `Generate a list of ${count} practical, natural Mandarin Chinese conversational sentences used in daily life.
Focus on these scenarios: ${selectedThemes}.
Make the sentences short to medium length (3-10 Chinese characters), natural, practical, and highly useful for daily communication.${exclusionPrompt}
Return a JSON array of objects where each object has:
- "english": string (Natural English translation)
- "hanzi": string (Simplified Chinese sentence)
- "pinyin": string (Complete Pinyin with accurate tone marks)
- "example": string (A full conversational dialogue/example using this sentence in Pinyin FIRST, followed by English in parentheses SECOND. E.g., "Děng xià gěi wǒ dǎ diànhuà. (Call me a bit later.)" - MUST have both Pinyin and English in parentheses)
- "memorizationTip": string (A helpful breakdown or tip for remembering this phrase)`,
      config: {
        systemInstruction:
          "You are a conversational Mandarin Chinese tutor. Output ONLY a valid JSON array. In the 'example' field, you MUST always provide the sentence in Pinyin first, with the English translation in parentheses second. Strictly avoid exact duplicate sentences from the exclusion list.",
        responseMimeType: "application/json",
        temperature: 0.75,
      },
    });

    const parsed = parseJsonResponse<GeneratedItem[]>(response.text || "");
    if (Array.isArray(parsed)) {
      const existingSet = new Set(excludedList.map((s) => normZh(s)));
      const filtered = parsed
        .map(normalizeGeneratedSentence)
        .filter(
          (item): item is NormalizedSentenceItem =>
            item !== null && !existingSet.has(normZh(item.hanzi))
        );
      return res.json(filtered.length > 0 ? filtered.slice(0, count) : parsed.slice(0, count));
    }

    return res.json(parsed);
  } catch (error: unknown) {
    const status = getErrorStatus(error);
    console.info("Using resilient sentences fallback pool:", status || "offline/quota");
    const existingSet = new Set(excludedList.map((s) => normZh(s)));
    const selected = sampleFallback(
      FALLBACK_SENTENCES_POOL,
      count,
      (item) => !existingSet.has(normZh(item.hanzi))
    );
    return res.json(selected);
  }
});

export default router;
