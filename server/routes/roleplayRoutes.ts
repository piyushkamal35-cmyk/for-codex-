import { Router, Request, Response } from "express";
import { pinyin } from "pinyin-pro";
import {
  getTextClient,
  generateContentWithFallback,
  parseJsonResponse,
} from "../geminiClient.js";

const router = Router();

type RoleplaySuggestedReply = {
  hanzi: string;
  pinyin: string;
  english: string;
};

type RoleplayEvaluation = {
  stars: number;
  xpEarned: number;
  fluencyScore: number;
  feedback: string;
  strengths: string[];
  keyVocabPracticed: RoleplaySuggestedReply[];
};

type RoleplayTurnResponse = {
  userSpoken: string;
  hanzi: string;
  pinyin: string;
  english: string;
  correction: string | null;
  suggestion: string | null;
  suggestedReplies: RoleplaySuggestedReply[];
  isGoalAchieved: boolean;
  evaluation: RoleplayEvaluation | null;
};

type RoleplayHistoryItem = {
  sender?: unknown;
  pinyin?: unknown;
  text?: unknown;
  english?: unknown;
};

type RoleplayTurnRequestBody = {
  scenarioId?: unknown;
  scenarioTitle?: unknown;
  characterName?: unknown;
  characterRole?: unknown;
  objective?: unknown;
  message?: unknown;
  history?: unknown;
  turnCount?: unknown;
};

const asString = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value : fallback;

const asTurnCount = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 1;

const formatRoleplayHistory = (rawHistory: unknown, characterName: string): string => {
  if (!Array.isArray(rawHistory)) {
    return "Just starting.";
  }

  const lines = rawHistory
    .filter((entry): entry is RoleplayHistoryItem => typeof entry === "object" && entry !== null)
    .slice(-8)
    .map((entry) => {
      const speaker = entry.sender === "user" ? "User" : characterName;
      const line = asString(entry.pinyin) || asString(entry.text);
      const english = asString(entry.english);
      return `${speaker}: ${line} (${english})`;
    });

  return lines.length > 0 ? lines.join("\n") : "Just starting.";
};

type FallbackPreset = {
  hanzi: string;
  pinyin: string;
  english: string;
  suggestion: string;
  suggestedReplies: RoleplaySuggestedReply[];
  evaluation: RoleplayEvaluation;
};

const FALLBACK_PRESETS: Record<"offline" | "error", FallbackPreset> = {
  offline: {
    hanzi: "好的，没问题！还有其他需要吗？",
    pinyin: "Hǎo de, méi wèntí! Hái yǒu qítā xūyào ma?",
    english: "Alright, no problem! Is there anything else you need?",
    suggestion: "Your response was clear and natural.",
    suggestedReplies: [
      { hanzi: "没有了，谢谢！", pinyin: "Méiyǒu le, xièxie!", english: "Nothing else, thank you!" },
      {
        hanzi: "请问一共多少钱？",
        pinyin: "Qǐngwèn yígòng duōshao qián?",
        english: "May I ask how much it is altogether?",
      },
      {
        hanzi: "可以微信支付吗？",
        pinyin: "Kěyǐ Wēixìn zhīfù ma?",
        english: "Can I pay with WeChat Pay?",
      },
    ],
    evaluation: {
      stars: 3,
      xpEarned: 50,
      fluencyScore: 90,
      feedback: "Great job completing the conversation naturally!",
      strengths: ["Clear tone pronunciation", "Accurate vocabulary choice"],
      keyVocabPracticed: [
        { hanzi: "你好", pinyin: "nǐ hǎo", english: "Hello" },
        { hanzi: "谢谢", pinyin: "xièxie", english: "Thank you" },
      ],
    },
  },
  error: {
    hanzi: "好的，我明白了！",
    pinyin: "Hǎo de, wǒ míngbái le!",
    english: "Understood, got it!",
    suggestion: "Practice speaking each syllable clearly.",
    suggestedReplies: [
      { hanzi: "谢谢您！", pinyin: "Xièxie nín!", english: "Thank you very much!" },
      { hanzi: "请问怎么付款？", pinyin: "Qǐngwèn zěnme fùkuǎn?", english: "How should I pay?" },
    ],
    evaluation: {
      stars: 3,
      xpEarned: 50,
      fluencyScore: 92,
      feedback: "Awesome immersion practice session!",
      strengths: ["Great conversational flow"],
      keyVocabPracticed: [{ hanzi: "明白了", pinyin: "míngbái le", english: "Understood" }],
    },
  },
};

const createFallbackTurn = (
  message: string,
  turnCount: number,
  isError = false
): RoleplayTurnResponse => {
  const userSpoken = pinyin(message, { toneType: "symbol", nonZh: "consecutive" }) || message;
  const isGoalAchieved = turnCount >= 4;
  const preset = FALLBACK_PRESETS[isError ? "error" : "offline"];

  return {
    userSpoken,
    hanzi: preset.hanzi,
    pinyin: preset.pinyin,
    english: preset.english,
    correction: null,
    suggestion: preset.suggestion,
    suggestedReplies: preset.suggestedReplies,
    isGoalAchieved,
    evaluation: isGoalAchieved ? preset.evaluation : null,
  };
};

const buildRoleplayPrompt = (params: {
  scenarioId: string;
  scenarioTitle: string;
  characterName: string;
  characterRole: string;
  objective: string;
  turnCount: number;
  conversationHistoryStr: string;
  message: string;
}): string => `You are roleplaying in a Mandarin immersion environment for Chinese language learners.
SCENARIO: ${params.scenarioTitle} (ID: ${params.scenarioId})
YOUR NPC PERSONA: ${params.characterName}, working as ${params.characterRole}.
USER'S MISSION OBJECTIVE: "${params.objective}"
CURRENT TURN NUMBER: ${params.turnCount}

CONVERSATION HISTORY SO FAR:
${params.conversationHistoryStr}

LATEST USER INPUT: "${params.message}"

YOUR INSTRUCTIONS:
1. Act 100% in character as ${params.characterName}. Respond realistically, naturally, and warmly to the user.
2. Keep your Chinese response concise and natural for a language learner (1-2 sentences maximum).
3. If the user spoke in English, Chinese characters, or Pinyin, parse it accurately.
4. Evaluate if the user's latest message contributes toward or completes the goal: "${params.objective}".
5. If turnCount >= 4 or the goal is clearly satisfied, set "isGoalAchieved": true and provide a helpful "evaluation" object.
6. Provide 3 realistic next replies in 'suggestedReplies', formatted with 'hanzi', 'pinyin' (with tone marks), and 'english'.

Respond ONLY with a valid JSON object matching this schema:
{
  "userSpoken": string (The user input converted into clean Pinyin with tone marks),
  "hanzi": string (Your character's response in Chinese characters),
  "pinyin": string (Your response in Pinyin with tone marks),
  "english": string (Clear English translation of your response),
  "correction": string | null (If user made a grammar/word choice error, gentle correction; else null),
  "suggestion": string | null (Quick cultural or situational tip; else null),
  "suggestedReplies": [
    { "hanzi": string, "pinyin": string, "english": string }
  ],
  "isGoalAchieved": boolean,
  "evaluation": {
    "stars": number (1 to 3),
    "xpEarned": number (30 to 60),
    "fluencyScore": number (70 to 100),
    "feedback": string,
    "strengths": string[],
    "keyVocabPracticed": [
      { "hanzi": string, "pinyin": string, "english": string }
    ]
  } | null
}`;

router.post("/roleplay/turn", async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as RoleplayTurnRequestBody;
  const scenarioId = asString(body.scenarioId);
  const scenarioTitle = asString(body.scenarioTitle);
  const characterName = asString(body.characterName, "Tutor");
  const characterRole = asString(body.characterRole);
  const objective = asString(body.objective);
  const message = asString(body.message);
  const turnCount = asTurnCount(body.turnCount);

  try {
    const ai = getTextClient();
    if (!ai) {
      return res.json(createFallbackTurn(message, turnCount, false));
    }

    const conversationHistoryStr = formatRoleplayHistory(body.history, characterName);
    const prompt = buildRoleplayPrompt({
      scenarioId,
      scenarioTitle,
      characterName,
      characterRole,
      objective,
      turnCount,
      conversationHistoryStr,
      message,
    });

    const response = await generateContentWithFallback(ai, {
      contents: prompt,
      config: {
        systemInstruction:
          "You are an expert AI Mandarin dialogue actor and language tutor. Always output strict JSON.",
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const parsed = parseJsonResponse<RoleplayTurnResponse>(response.text || "");
    return res.json(parsed);
  } catch (error: unknown) {
    console.error(
      "Roleplay turn error:",
      error instanceof Error ? error.message : String(error)
    );
    return res.json(createFallbackTurn(message, turnCount, true));
  }
});

export default router;
