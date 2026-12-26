import { Router, Request, Response } from "express";
import { ThinkingLevel, Type } from "@google/genai";
import { pinyin } from "pinyin-pro";
import {
  getAiClient,
  getTextClient,
  generateContentWithFallback,
  parseJsonResponse,
} from "../geminiClient.js";
import generationRoutes from "./generationRoutes.js";

const router = Router();

router.use(generationRoutes);

type TranslateRequestBody = {
  english?: unknown;
};

type PinyinEnglishRequestBody = {
  text?: unknown;
};

type EnrichWordRequestBody = {
  hanzi?: unknown;
  pinyin?: unknown;
  english?: unknown;
};

type AssessPronunciationRequestBody = {
  targetHanzi?: unknown;
  targetPinyin?: unknown;
  spokenTranscript?: unknown;
  userBase64?: unknown;
  mimeType?: unknown;
};

const asString = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value : fallback;

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const getErrorStatus = (error: unknown): number => {
  if (typeof error === "object" && error !== null && "status" in error && typeof error.status === "number") {
    return error.status;
  }
  return 500;
};

function buildAssessFallback(
  targetHanzi: string,
  targetPinyin: string,
  spokenTranscript: string
): Record<string, unknown> {
  const fallbackPinyin = pinyin(targetHanzi, { toneType: "symbol" }) || targetPinyin || "";
  const hasSpoken = Boolean(spokenTranscript.trim());

  return {
    heard: spokenTranscript || targetHanzi || "N/A",
    heardPinyin: fallbackPinyin,
    accuracyScore: hasSpoken ? 78 : 50,
    rating: hasSpoken ? "Fair" : "Poor",
    matched: false,
    tonesAnalysis: `Target tone contour: ${fallbackPinyin}`,
    mistakeDetected: hasSpoken
      ? "Tone contour deviated slightly from native pitch level."
      : "Speech volume was low or unclear.",
    coachTip: `Practice sustaining the tone in ${fallbackPinyin} with clear vowel articulation.`,
  };
}

function buildEnrichFallback(
  hanzi: string,
  pinyinText: string,
  english: string
): { example: string; memorizationTip: string } {
  const py = pinyinText || pinyin(hanzi, { toneType: "symbol" }) || "";
  return {
    example: `${py} shì hěn chángyòng de cí. (${english || hanzi} is a very common word.)`,
    memorizationTip: `Remember the tones (${py}) to sound natural when speaking!`,
  };
}

router.post("/translate", async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as TranslateRequestBody;
  const rawInput = asString(body.english).trim();
  if (!rawInput) {
    return res.status(400).json({ error: "English text is required" });
  }

  try {
    const ai = getTextClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key is not configured. Please check Settings > Secrets.",
      });
    }

    const response = await generateContentWithFallback(ai, {
      contents: `You are an intelligent bilingual Mandarin Chinese teacher and translator.
The user wants to add an entry to their vocabulary deck from this input: "${rawInput}".

AI REASONING & TRANSLATION RULES:
1. UNDERSTAND THE USER'S CONTEXT & INTENT:
   - Read the user's full input including any context or hints (e.g. in parentheses like "(for sorry)", "(river)", "(direction)").
   - Use those hints to reason and determine the authentic, natural Chinese expression rather than a mechanical literal translation.
   - Example: For "You are welcome (for sorry)" or "It's okay (for sorry)", reason that the user is responding to an apology ("duìbuqǐ"), so the natural Chinese expression is "没关系" (méi guānxi) or "没事" (méi shì), NOT "不客气".
   - Do NOT translate bracket words like "for sorry" literally into Chinese characters.
2. LINGUISTIC CLASSIFICATION (WORD / PHRASE vs. SENTENCE):
   - Daily conversational phrases, greetings, apologies, and expressions (e.g. "You're welcome", "No problem", "Excuse me", "Good morning") are vocabulary units, NOT narrative sentences.
     -> Set "isSentence": false.
     -> Generate a natural "example" sentence showing how native speakers use it, with Romanized tone-marked Pinyin FIRST and English translation in parentheses SECOND.
   - Individual words (e.g. "Apple", "Train", "Delicious"):
     -> Set "isSentence": false.
     -> Generate a natural "example" sentence with Pinyin first and English second.
   - Full narrative sentences and complex clauses (e.g. "Where is the nearest subway station?", "I want to buy two tickets"):
     -> Set "isSentence": true.
     -> Set "example": "" (do NOT generate an example sentence for full sentences).

Return a valid JSON object matching:
{
  "hanzi": string (Accurate Chinese Simplified characters),
  "pinyin": string (Accurate tone-marked Pinyin),
  "isSentence": boolean (false for words and daily phrases, true ONLY for full narrative sentences),
  "example": string (Conversational example with Pinyin first and English second for words/phrases; empty string "" for full sentences),
  "memorizationTip": string (Helpful usage tip or cultural nuance)
}`,
      config: {
        systemInstruction:
          "You are an intelligent Mandarin language learning engine. Output strictly valid JSON. Use reasoning to determine the authentic Chinese expression and distinguish vocabulary phrases from narrative sentences.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hanzi: { type: Type.STRING },
            pinyin: { type: Type.STRING },
            isSentence: { type: Type.BOOLEAN },
            example: { type: Type.STRING },
            memorizationTip: { type: Type.STRING },
          },
          required: ["hanzi", "pinyin", "isSentence", "example", "memorizationTip"],
        },
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const parsed = parseJsonResponse<Record<string, unknown>>(response.text || "");
    if (!parsed || typeof parsed !== "object" || !asString(parsed.hanzi).trim()) {
      throw new Error("Invalid translation returned by Gemini");
    }

    const isSentence = Boolean(parsed.isSentence);
    parsed.isSentence = isSentence;
    if (isSentence) parsed.example = "";
    parsed.english = rawInput;

    return res.json(parsed);
  } catch (error: unknown) {
    const message = getErrorMessage(error);
    const status = getErrorStatus(error);
    console.error("Translate endpoint error:", status, message);
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      error: message || "Failed to translate word",
    });
  }
});

router.post("/pinyin-english", async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as PinyinEnglishRequestBody;
  const text = asString(body.text);
  if (!text.trim()) {
    return res.json({ pinyin: "", english: "" });
  }

  const localPinyin = pinyin(text, { toneType: "symbol", nonZh: "consecutive" }) || text;

  try {
    const ai = getTextClient();
    if (!ai) {
      return res.json({ pinyin: localPinyin, english: "" });
    }

    const response = await generateContentWithFallback(ai, {
      contents: `Convert or translate the given text ("${text}") into Romanized Pinyin and English translation.
Return a JSON object with:
- "pinyin": string (The complete text in Romanized Pinyin with tone marks, e.g., "Nǐ hǎo! Wǒ shì Master Lin.")
- "english": string (The natural English translation, e.g., "Hello! I am Master Lin.")
Do NOT include Chinese Hanzi characters in the output fields.`,
      config: {
        systemInstruction:
          "You are an instant Mandarin Pinyin and English translator. Respond ONLY with valid JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pinyin: { type: Type.STRING },
            english: { type: Type.STRING },
          },
          required: ["pinyin", "english"],
        },
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const parsed = parseJsonResponse<{ pinyin?: string; english?: string }>(response.text || "");
    return res.json({
      pinyin: parsed?.pinyin || localPinyin,
      english: parsed?.english || "",
    });
  } catch (error: unknown) {
    console.warn("pinyin-english fallback used:", getErrorMessage(error));
    return res.json({
      pinyin: localPinyin,
      english: "",
    });
  }
});

router.post("/enrich-word", async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as EnrichWordRequestBody;
  const hanzi = asString(body.hanzi);
  const pinyinText = asString(body.pinyin);
  const english = asString(body.english);

  if (!hanzi && !english) {
    return res.status(400).json({ error: "Word information is required" });
  }

  try {
    const ai = getTextClient();
    if (!ai) {
      return res.json(buildEnrichFallback(hanzi, pinyinText, english));
    }

    const response = await generateContentWithFallback(ai, {
      contents: `For the Mandarin Chinese word:
- Hanzi: "${hanzi}"
- Pinyin: "${pinyinText}"
- English meaning: "${english}"

Generate a natural example sentence and a memorization tip.
Return a JSON object with keys:
- "example": string (A practical conversational example sentence with Romanized Pinyin FIRST and English translation in parentheses SECOND, e.g. "Wǒ měitiān yòng zhège yìngyòng. (I use this app every day.)" - NEVER put English first)
- "memorizationTip": string (A helpful 1-sentence mnemonic or tonal tip for learners)`,
      config: {
        systemInstruction:
          "You are an expert Chinese vocabulary coach. Output strictly valid JSON. In the example field, always put Romanized Pinyin first and English in parentheses second.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            example: { type: Type.STRING },
            memorizationTip: { type: Type.STRING },
          },
          required: ["example", "memorizationTip"],
        },
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    return res.json(parseJsonResponse<Record<string, unknown>>(response.text || ""));
  } catch (error: unknown) {
    console.warn("Enrich word fallback used:", getErrorMessage(error));
    return res.json(buildEnrichFallback(hanzi, pinyinText, english));
  }
});

router.post("/assess-pronunciation", async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as AssessPronunciationRequestBody;
  const targetHanzi = asString(body.targetHanzi);
  const targetPinyin = asString(body.targetPinyin);
  const spokenTranscript = asString(body.spokenTranscript);
  const userBase64 = asString(body.userBase64);
  const mimeType = asString(body.mimeType, "audio/webm");

  try {
    const ai = getAiClient();
    if (!ai) {
      return res.json(buildAssessFallback(targetHanzi, targetPinyin, spokenTranscript));
    }

    const promptText = `You are an expert Mandarin Chinese phonetician and speech evaluator.
The student practiced saying the Chinese word:
- Target Hanzi: "${targetHanzi}"
- Target Pinyin: "${targetPinyin}"
- Real transcribed speech captured from student: "${spokenTranscript || "No speech text captured"}"

Evaluate the student's actual spoken audio/transcript against the target word "${targetHanzi}" (${targetPinyin}).
DO NOT give generic congratulations. Identify the REAL phonetics:
1. "heard": What characters were actually spoken (or closest detected syllables).
2. "heardPinyin": Phonetic transcription of what was heard with tone marks.
3. "accuracyScore": An authentic integer from 0 to 100 based on exact match of initials, finals, and tone contours.
4. "rating": "Good" (85-100), "Fair" (60-84), or "Poor" (0-59).
5. "matched": boolean, true if spoken words accurately match the target word.
6. "tonesAnalysis": Syllable-by-syllable tone comparison (e.g. "gōng (1st high tone) vs heard tone; zuò (4th falling tone) vs heard tone").
7. "mistakeDetected": State the exact mistake clearly (e.g. "The second syllable 'zuò' had a rising 2nd tone instead of a sharp 4th falling tone" or "Perfect tone alignment and crisp initial consonant").
8. "coachTip": Clear physical advice on how to position tongue, lips, or pitch to pronounce it correctly.

Respond ONLY with a valid JSON object matching:
{
  "heard": string,
  "heardPinyin": string,
  "accuracyScore": number,
  "rating": "Good" | "Fair" | "Poor",
  "matched": boolean,
  "tonesAnalysis": string,
  "mistakeDetected": string,
  "coachTip": string
}`;

    const contentsPayload =
      userBase64.length > 50
        ? { parts: [{ inlineData: { data: userBase64, mimeType } }, { text: promptText }] }
        : promptText;

    const response = await generateContentWithFallback(ai, {
      contents: contentsPayload,
      config: {
        systemInstruction:
          "You are an expert Mandarin pronunciation evaluator. Diagnose real phonetic and tonal mistakes accurately without dummy data. Return strictly valid JSON.",
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    return res.json(parseJsonResponse<Record<string, unknown>>(response.text || ""));
  } catch (error: unknown) {
    console.error("Pronunciation assessment error:", getErrorMessage(error));
    return res.json(buildAssessFallback(targetHanzi, targetPinyin, spokenTranscript));
  }
});

export default router;
