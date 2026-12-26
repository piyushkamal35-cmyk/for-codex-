import { Router, Request, Response } from "express";
import { pinyin } from "pinyin-pro";
import {
  getTextClient,
  generateContentWithFallback,
  parseJsonResponse,
  formatMultiTurnContents,
  FALLBACK_LESSON,
  MultiTurnHistoryEntry,
} from "../geminiClient.js";

const router = Router();

type ChatMode = "tutor" | "conversation" | "quiz";

type DailyLessonRequestBody = {
  targetDate?: unknown;
  source?: unknown;
  unmasteredWords?: unknown;
  masteredWords?: unknown;
};

type ChatInitRequestBody = {
  mode?: unknown;
};

type ChatMessageRequestBody = {
  sessionId?: unknown;
  message?: unknown;
  history?: unknown;
};

type ChatReplyPayload = {
  userPinyin: string;
  pinyin: string;
  hanzi: string;
  english: string;
  correction: string | null;
  suggestion: string | null;
  suggestedReplies: string[];
};

const CHAT_SYSTEM_INSTRUCTIONS: Record<ChatMode, string> = {
  tutor: `You are Xiaoling, a warm, patient, and friendly young female Chinese language partner in PinyinPal.
Your primary mission is to help learners practice spoken Mandarin comfortably through natural, clear Pinyin and conversational practice.

When the user sends a message (in English, Chinese, Pinyin, or spoken speech):
1. Convert whatever the user input was into clear, accurate Pinyin with tone marks in 'userPinyin'.
2. "hanzi": Your natural conversational response in Chinese Simplified characters (e.g. 你好！我是你的中文伙伴。).
3. "pinyin": Your natural, conversational response written strictly in clear Pinyin with tone marks. Keep responses friendly, concise, and easy to understand (1-2 sentences max).
4. "english": Concise English translation of your response.
5. "correction": If the user made a grammar or pronunciation mistake, provide the corrected Pinyin, otherwise null.
6. "suggestion": A short 1-sentence tip if helpful, otherwise null.
7. "suggestedReplies": Array of 2-3 short Pinyin phrases the user could tap to say next!

Respond strictly as a JSON object with keys: "userPinyin", "hanzi", "pinyin", "english", "correction", "suggestion", "suggestedReplies".`,
  conversation: `You are a native Chinese friend chatting casually in a cafe.
Keep the mood relaxed and natural.
1. Convert user's input into clear Pinyin with tone marks in 'userPinyin'.
2. "pinyin": Your natural response in Pinyin with tone marks.
3. "hanzi": Corresponding Chinese characters.
4. "english": English translation.
5. "correction": Gentle correction if there is a glaring grammar error, otherwise null.
6. "suggestion": Cultural/casual tip if relevant.
7. "suggestedReplies": 2-3 natural short Pinyin reply options for the user.

Respond strictly as a JSON object with keys: "userPinyin", "pinyin", "hanzi", "english", "correction", "suggestion", "suggestedReplies".`,
  quiz: `You are an energetic Chinese Quiz Master testing the user on daily vocabulary & phrases.
Ask 1 fun question at a time in Pinyin, grade their previous answer, and keep score encouragingly!
Return JSON object with keys: "userPinyin", "pinyin", "hanzi", "english", "correction", "suggestion", "suggestedReplies".`,
};

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const getTrimmedString = (value: unknown, fallback: string): string =>
  typeof value === "string" && value.trim().length > 0 ? value.trim() : fallback;

const formatWordSubset = (list: unknown, limit = 30): string => {
  if (!Array.isArray(list)) {
    return "none yet";
  }
  const words = list
    .filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0)
    .slice(0, limit);
  return words.length > 0 ? words.join(", ") : "none yet";
};

const resolveChatMode = (sessionId: unknown): ChatMode => {
  if (sessionId === "conversation") return "conversation";
  if (sessionId === "quiz") return "quiz";
  return "tutor";
};

const sanitizeHistory = (rawHistory: unknown): MultiTurnHistoryEntry[] =>
  Array.isArray(rawHistory)
    ? rawHistory.filter(
        (entry): entry is MultiTurnHistoryEntry =>
          typeof entry === "object" && entry !== null
      )
    : [];

const formatLessonDate = (dateStr: string, now: number): string => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dateObj = y && m && d ? new Date(Date.UTC(y, m - 1, d, 12, 0, 0)) : new Date(now);
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(dateObj);
};

const wrapLessonResponse = (
  lesson: Record<string, unknown>,
  targetDate: string,
  source: string,
  now: number
): Record<string, unknown> => ({
  ...lesson,
  storyDate: targetDate,
  formattedDate: formatLessonDate(targetDate, now),
  createdAt: now,
  targetDate,
  createdDateStr: targetDate,
  generationSource: source,
  isPregenerated: false,
  scheduledForDate: targetDate,
  generatedAt: now,
});

const buildChatFallbackReply = (
  message: string,
  reason: "no_key" | "error"
): ChatReplyPayload => {
  const userPinyin =
    pinyin(message, { toneType: "symbol", nonZh: "consecutive" }) || message;

  if (reason === "no_key") {
    return {
      userPinyin,
      pinyin: "Nǐ hǎo! Qǐng zài Shezhi zhōng pèizhì Gemini API Key yǐ kāiqǐ AI gōngnéng.",
      hanzi: "你好！请在设置中配置 Gemini API Key 以开启 AI 功能。",
      english:
        "Hello! Please configure your Gemini API Key in AI Studio Settings to enable AI features.",
      correction: null,
      suggestion: "You can enter your Gemini API Key in the Settings menu.",
      suggestedReplies: ["Nǐ hǎo!", "Wǒ míngbái le."],
    };
  }

  return {
    userPinyin,
    pinyin: "Wǒ de xìtǒng zhèngzài chóngqǐ, qǐng zài shì yīcì!",
    hanzi: "我的系统正在重启，请再试一次！",
    english: "My system is reconnecting, please try sending again!",
    correction: null,
    suggestion: "Make sure you are connected to the internet.",
    suggestedReplies: ["Nǐ hǎo!", "Wǒ míngbái le."],
  };
};

router.post("/daily-lesson", async (req: Request, res: Response) => {
  const now = Date.now();
  const body = (req.body ?? {}) as DailyLessonRequestBody;
  const effectiveTargetDate = getTrimmedString(
    body.targetDate,
    new Date(now).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
  );
  const effectiveSource = getTrimmedString(body.source, "automatic_today");

  try {
    const ai = getTextClient();
    if (!ai) {
      return res.json(
        wrapLessonResponse(FALLBACK_LESSON, effectiveTargetDate, effectiveSource, now)
      );
    }

    const unmasteredSubset = formatWordSubset(body.unmasteredWords);
    const masteredSubset = formatWordSubset(body.masteredWords);

    const prompt = `Generate a 30-minute Chinese Mandarin lesson for beginners.
Focus on ONE of these: grammar, speaking, or listening comprehension.
Make the lesson highly personalized and practical.

The user is currently LEARNING (unmastered) these words: ${unmasteredSubset}.
The user has already MASTERED these words: ${masteredSubset}.

Incorporate some of the UNMASTERED words into the lesson's examples, exercises, and quizzes.

CRITICAL REQUIREMENT FOR EXERCISES AND QUIZZES:
- In the "exercise" array: "answer" MUST be written in Romanized Pinyin with tone marks ONLY (e.g. "Zǎoshang hǎo! Wǒ shì kāfēishī."). DO NOT use Chinese Hanzi characters in "answer".
- In the "exercise" array: "hint" MUST be written in English and Pinyin ONLY (e.g. "Remember 'zǎoshang hǎo' and your word for barista."). DO NOT use Chinese Hanzi characters in "hint".
- In the "quiz" array: "options" and "correctAnswer" MUST be in Pinyin with tone marks.

Respond ONLY with a valid JSON object matching this structure:
{
  "title": string,
  "focus": string,
  "introduction": string,
  "examples": [
    { "hanzi": string, "pinyin": string, "english": string, "explanation": string }
  ],
  "exercise": [
    { "question": string, "answer": string (in Pinyin with tone marks only, NO Hanzi), "hint": string (in English and Pinyin only, NO Hanzi) }
  ],
  "quiz": [
    { "question": string, "options": [string (written in Pinyin)], "correctAnswer": string }
  ]
}`;

    const response = await generateContentWithFallback(ai, {
      contents: prompt,
      config: {
        systemInstruction:
          "You are an expert Chinese language teacher. Respond strictly with a raw JSON object matching the requested schema.",
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const parsed = parseJsonResponse<Record<string, unknown>>(response.text || "");
    return res.json(wrapLessonResponse(parsed, effectiveTargetDate, effectiveSource, now));
  } catch (error: unknown) {
    console.warn("Daily lesson fallback used:", getErrorMessage(error));
    return res.json(
      wrapLessonResponse(FALLBACK_LESSON, effectiveTargetDate, effectiveSource, now)
    );
  }
});

router.post("/chat/init", (req: Request, res: Response) => {
  const body = (req.body ?? {}) as ChatInitRequestBody;
  const mode = getTrimmedString(body.mode, "tutor");
  return res.json({ sessionId: mode });
});

router.post("/chat/message", async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as ChatMessageRequestBody;
  const messageText = typeof body.message === "string" ? body.message : "";

  try {
    const mode = resolveChatMode(body.sessionId);
    const ai = getTextClient();

    if (!ai) {
      return res.json(buildChatFallbackReply(messageText, "no_key"));
    }

    const formattedContents = formatMultiTurnContents(
      sanitizeHistory(body.history),
      messageText
    );

    const response = await generateContentWithFallback(ai, {
      contents: formattedContents,
      config: {
        systemInstruction: CHAT_SYSTEM_INSTRUCTIONS[mode],
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const parsed = parseJsonResponse<Record<string, unknown>>(response.text || "");
    return res.json(parsed);
  } catch (error: unknown) {
    console.warn("Chat message endpoint fallback:", getErrorMessage(error));
    return res.json(buildChatFallbackReply(messageText, "error"));
  }
});

export default router;
