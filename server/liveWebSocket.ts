import type { Server as HttpServer } from "http";
import { WebSocket, WebSocketServer } from "ws";
import {
  GoogleGenAI,
  LiveConnectConfig,
  LiveServerMessage,
  Modality,
  Session,
} from "@google/genai";
import { getAiClient } from "./geminiClient.js";

type SendWsMessage = (payload: Record<string, unknown>) => void;

type ExtendedServerContent = LiveServerMessage["serverContent"] & {
  userTurn?: { parts?: Array<{ text?: string }> };
  inputAudioTranscription?: { text?: string };
};

type ExtendedLiveMessage = LiveServerMessage & {
  inputAudioTranscription?: { text?: string };
};

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return String(err || fallback);
}

function buildLiveSystemInstruction(mode: string, hanzi: string, pinyin: string): string {
  if (mode === "transcribe") {
    return `You are Gemini 3.5 Transcribe Live, an expert real-time Mandarin Chinese transcription and speech evaluation coach.
The student is practicing the target Chinese word: "${hanzi}" (Pinyin: "${pinyin}").
Transcribe the user's speech accurately. Check tone accuracy, pronunciation precision, and confirm match with "${hanzi}". Keep your response concise.`;
  }

  return `You are Master Lin, an encouraging, patient, and expert live AI Mandarin Tutor in PinyinPal.
Your mission is to conduct an interactive, real-time voice conversation in Mandarin Chinese.
Help the student practice spoken Mandarin and Pinyin.

CRITICAL VOICE & TRANSCRIPT INSTRUCTIONS:
- WHEN SPEAKING AUDIO OUTPUT: You MUST SPEAK ONLY IN PINYIN / MANDARIN CHINESE out loud.
- ABSOLUTELY NEVER speak any English words, English translations, or English phrases out loud in your audio output.
- FOR TEXT TRANSCRIPT OUTPUT: Output your response with both Pinyin and English translation in parentheses, like:
  "Nǐ hǎo! Wǒ shì Master Lin. (Hello! I am Master Lin.)"
- REMEMBER: In spoken voice audio, speak ONLY the Pinyin part ("Nǐ hǎo! Wǒ shì Master Lin."). Do NOT pronounce any English words or parentheses aloud in audio!
- Keep spoken responses concise (1-2 short sentences max) so the student gets plenty of time to practice speaking!`;
}

function forwardServerMessage(message: LiveServerMessage, sendMsg: SendWsMessage): void {
  const parts = message.serverContent?.modelTurn?.parts ?? [];
  for (const part of parts) {
    if (part.inlineData?.data) {
      sendMsg({ type: "audio", audio: part.inlineData.data });
    }
    if (part.text) {
      sendMsg({ type: "modelText", text: part.text });
    }
  }

  const serverContent = message.serverContent as ExtendedServerContent | undefined;
  serverContent?.userTurn?.parts?.forEach((part) => {
    if (part.text) {
      sendMsg({ type: "userTranscript", text: part.text });
      sendMsg({ type: "userText", text: part.text });
    }
  });

  const extendedMessage = message as ExtendedLiveMessage;
  const transcriptText =
    serverContent?.inputTranscription?.text ||
    serverContent?.inputAudioTranscription?.text ||
    extendedMessage.inputAudioTranscription?.text;

  if (transcriptText) {
    sendMsg({ type: "userTranscript", text: transcriptText });
  }

  if (message.serverContent?.interrupted) {
    sendMsg({ type: "interrupted" });
  }
  if (message.serverContent?.turnComplete) {
    sendMsg({ type: "turnComplete" });
  }
}

async function connectLiveSession(
  ai: GoogleGenAI,
  mode: string,
  systemInstruction: string,
  sendMsg: SendWsMessage
): Promise<Session> {
  const liveModels =
    mode === "transcribe"
      ? ["gemini-3.5-transcribe-live", "gemini-3.8-live", "gemini-3.1-flash-live-preview"]
      : ["gemini-3.1-flash-live-preview", "gemini-2.5-flash"];
  let lastLiveError: unknown = null;

  const config: LiveConnectConfig = {
    responseModalities: [Modality.AUDIO],
    systemInstruction,
    ...(mode === "transcribe"
      ? {
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        }
      : {
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
        }),
  };

  for (const modelName of liveModels) {
    try {
      const liveSession = await ai.live.connect({
        model: modelName,
        config,
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            forwardServerMessage(message, sendMsg);
          },
          onerror: (err: unknown) => {
            const errMsg = getErrorMessage(err, "Live session error");
            console.error("Gemini Live session error:", errMsg);
            sendMsg({ type: "error", error: errMsg });
          },
          onclose: () => {
            sendMsg({ type: "closed" });
          },
        },
      });

      if (liveSession) {
        return liveSession;
      }
    } catch (mErr: unknown) {
      lastLiveError = mErr;
      console.warn(
        `Live model ${modelName} connect failed:`,
        getErrorMessage(mErr, "Connection failed")
      );
    }
  }

  throw lastLiveError || new Error("All Live API models failed to connect");
}

export function setupWebSocketServer(httpServer: HttpServer): void {
  const wss = new WebSocketServer({ server: httpServer, path: "/live" });

  wss.on("connection", async (clientWs, req) => {
    let session: Session | null = null;
    const sendMsg: SendWsMessage = (payload) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      const url = new URL(req.url || "", "http://localhost");
      const mode = url.searchParams.get("mode") || "tutor";
      const hanzi = url.searchParams.get("hanzi") || "";
      const pinyin = url.searchParams.get("pinyin") || "";

      console.log(`Client connected to Gemini Live WebSocket (mode: ${mode}, word: ${hanzi})`);

      const ai = getAiClient();
      if (!ai) {
        sendMsg({
          type: "error",
          error: "Gemini API key is not configured. Please set GEMINI_API_KEY in AI Studio Settings.",
        });
        clientWs.close();
        return;
      }

      session = await connectLiveSession(
        ai,
        mode,
        buildLiveSystemInstruction(mode, hanzi, pinyin),
        sendMsg
      );

      sendMsg({ type: "ready" });

      clientWs.on("message", (data: Buffer | string) => {
        try {
          const parsed: unknown = JSON.parse(data.toString());
          if (typeof parsed !== "object" || parsed === null) {
            return;
          }
          if ("audio" in parsed && typeof parsed.audio === "string" && parsed.audio.length > 0) {
            session?.sendRealtimeInput({
              audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" },
            });
          } else if (
            "text" in parsed &&
            typeof parsed.text === "string" &&
            parsed.text.length > 0
          ) {
            session?.sendRealtimeInput({
              text: parsed.text,
            });
          }
        } catch (e: unknown) {
          console.error("WS message parse error:", e instanceof Error ? e.message : e);
        }
      });

      clientWs.on("close", () => {
        try {
          session?.close();
        } catch {
          return;
        }
      });
    } catch (err: unknown) {
      const errMsg = getErrorMessage(err, "Failed to connect to Gemini Live");
      console.warn("Gemini Live session start note:", errMsg);
      sendMsg({ type: "error", error: errMsg });
    }
  });
}
