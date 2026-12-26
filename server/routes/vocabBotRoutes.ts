import { Router, Request, Response } from "express";
import {
  getTextClient,
  generateContentWithFallback,
  parseJsonResponse,
  formatMultiTurnContents,
  MultiTurnHistoryEntry,
} from "../geminiClient.js";

const router = Router();

type VocabBotRequestBody = {
  message?: unknown;
  history?: unknown;
  existingWords?: unknown;
};

const cleanExistingWords = (rawWords: unknown): string[] =>
  Array.isArray(rawWords)
    ? rawWords
        .filter((w): w is string => typeof w === "string")
        .map((w) => w.trim())
        .filter((w) => w.length > 0)
        .slice(0, 40)
    : [];

const sanitizeHistory = (rawHistory: unknown): MultiTurnHistoryEntry[] =>
  Array.isArray(rawHistory)
    ? rawHistory.filter(
        (entry): entry is MultiTurnHistoryEntry =>
          typeof entry === "object" && entry !== null
      )
    : [];

const buildVocabBotInstruction = (existingWords: string[]): string => {
  const existingContext =
    existingWords.length > 0
      ? `Words already in the user's vocabulary list: ${existingWords.join(", ")}.`
      : "";

  return `You are Pinypal Vocab Bot, a friendly, intelligent, and encouraging AI assistant built specifically to help Chinese language learners discover and add vocabulary to their deck.

CRITICAL RULES & BOUNDARIES:
1. You can explain meanings, cultural nuances, grammar tips, and find the best Chinese translation for any word or concept.
2. YOU CAN ONLY ADD WORDS. You are strictly forbidden from deleting, altering, or removing existing words. If the user asks you to delete something, politely explain that you can only add new vocabulary.
3. STRICT CONFIRMATION MANDATE: You must NEVER claim you have already added the word to their list. Instead, you extract and format the word into the 'proposedWord' JSON object so the user can review and click a button to confirm.
4. When the user asks to add an item or asks how to say a word/sentence (e.g. "Add apple", "Translate library", "Where is the bathroom?", "I want to drink water"):
Automatically detect whether the entry is an individual vocabulary WORD or a complete SENTENCE / conversational clause (e.g. has subject/verb, clause structure, or sentence punctuation):
- IF IT IS A SENTENCE:
  Set "isSentence": true.
  CRITICAL RULE: DO NOT generate any example sentence because the proposed item is already a sentence!
  Set "exampleHanzi": null, "examplePinyin": null, "exampleEnglish": null, "example": null.
- IF IT IS A WORD:
  Set "isSentence": false.
  Generate "exampleHanzi", "examplePinyin", "exampleEnglish", and "example" showing how to use the word.

Structure of 'proposedWord':
{
  "english": "English word or sentence capitalized (e.g. Apple or Where is the library?)",
  "hanzi": "Accurate Chinese Simplified characters (e.g. 苹果 or 图书馆在哪里？)",
  "pinyin": "Tone-marked Pinyin (e.g. píngguǒ or Túshūguǎn zài nǎlǐ?)",
  "isSentence": boolean,
  "exampleHanzi": "Simple Chinese example sentence (ONLY for words, null for sentences)",
  "examplePinyin": "Pinyin of the example sentence (ONLY for words, null for sentences)",
  "exampleEnglish": "English translation of the example sentence (ONLY for words, null for sentences)",
  "example": "Full example formatted (ONLY for words, null for sentences)",
  "memorizationTip": "A memorable mnemonic, tonal tip, or grammar note"
}
If no specific word or sentence is being proposed for addition (e.g. greetings, general questions), set 'proposedWord' to null.
5. If the EXACT word or phrase is already in their list (check: ${existingContext}), you can still explain it, but set 'proposedWord' to null and let them know it's already in their collection! CRITICAL: If the user asks for a phrase, idiom, or sentence (e.g. "this is for you" / 这是给你的), it is NEVER a duplicate just because an individual word (e.g. "you" / 你) exists in the deck. Always propose the new phrase!
6. Always return a valid JSON object matching:
{
  "pinyin": string (Your bot response written in tone-marked Pinyin),
  "hanzi": string (Your bot response in Chinese characters),
  "english": string (Ultra-short, 1 brief sentence maximum. If a word or sentence was proposed, simply say e.g. "Here is Delicious for your deck:"),
  "proposedWord": object or null,
  "suggestedReplies": string[] (2-3 very short suggestions e.g. ["Coffee ☕", "Airport ✈️"])
}`;
};

router.post("/vocab-bot/message", async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as VocabBotRequestBody;
  const cleanMsg = typeof body.message === "string" ? body.message.trim() : "";

  try {
    const ai = getTextClient();
    if (!ai) {
      return res.json({
        pinyin: "Nǐ hǎo! Qǐng shèzhì Gemini API Key yǐ qǐyòng zhìnéng cíhuì zhùshǒu.",
        hanzi: "你好！请设置 Gemini API Key 以启用智能词汇助手。",
        english:
          "Hello! Please ensure your Gemini API Key is configured to enable AI vocabulary intelligence.",
        proposedWord: null,
        suggestedReplies: ["How do I set up Gemini?", "Hello!"],
      });
    }

    const validWords = cleanExistingWords(body.existingWords);
    const systemInstruction = buildVocabBotInstruction(validWords);
    const formattedContents = formatMultiTurnContents(
      sanitizeHistory(body.history),
      cleanMsg
    );

    const response = await generateContentWithFallback(ai, {
      contents: formattedContents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.6,
      },
    });

    return res.json(parseJsonResponse<Record<string, unknown>>(response.text || ""));
  } catch (error: unknown) {
    console.warn(
      "Vocab bot message endpoint fallback:",
      error instanceof Error ? error.message : String(error)
    );
    return res.json({
      pinyin: "Wǒ xūyào zài shì yīcì, qǐng zàicì fāsòng nǐ de xiǎngfǎ!",
      hanzi: "我需要再试一次，请再次发送你的想法！",
      english:
        "I encountered a quick network hiccup. Please try sending your request again!",
      proposedWord: null,
      suggestedReplies: [`Add "${cleanMsg}" to vocabulary`, "Hello!"],
    });
  }
});

export default router;
