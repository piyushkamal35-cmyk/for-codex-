import { Router, Request, Response } from "express";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

type CachedTtsAudio = {
  buffer: Buffer;
  contentType: string;
};

type TtsSynthesisResult = CachedTtsAudio & {
  fromCache: boolean;
};

const router = Router();

const serverTtsCache = new Map<string, CachedTtsAudio>();
const activeTtsPromises = new Map<string, Promise<CachedTtsAudio>>();
const MAX_SERVER_TTS_CACHE_ITEMS = 600;

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

async function synthesizeMicrosoftOnce(text: string, voiceName: string): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text);
  const chunks: Buffer[] = [];

  return new Promise<Buffer>((resolve, reject) => {
    const safeClose = (): void => {
      try {
        tts.close();
      } catch {
        return;
      }
    };

    const timeout = setTimeout(() => {
      safeClose();
      reject(new Error("Microsoft TTS synthesis timeout after 4s"));
    }, 4000);

    audioStream.on("data", (chunk: Buffer | Uint8Array | string) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    audioStream.on("end", () => {
      clearTimeout(timeout);
      safeClose();
      if (chunks.length > 0) {
        resolve(Buffer.concat(chunks));
      } else {
        reject(new Error("Empty audio received from Microsoft TTS"));
      }
    });
    audioStream.on("error", (err: unknown) => {
      clearTimeout(timeout);
      safeClose();
      reject(err);
    });
  });
}

async function synthesizeMicrosoftTts(text: string, voiceName: string): Promise<Buffer> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await synthesizeMicrosoftOnce(text, voiceName);
    } catch (err: unknown) {
      lastError = err;
    }
  }
  throw new Error(
    lastError instanceof Error ? lastError.message : "Microsoft Edge TTS failed"
  );
}

async function synthesizeViaGoogleTts(
  trimmedText: string,
  lang: string
): Promise<CachedTtsAudio | null> {
  try {
    const encodedText = encodeURIComponent(trimmedText.slice(0, 200));
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=tw-ob&q=${encodedText}`;
    const response = await fetch(ttsUrl, {
      headers: {
        Referer: "https://translate.google.com/",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      },
    });

    if (response.ok) {
      const arrayBuffer = await response.arrayBuffer();
      if (arrayBuffer.byteLength > 0) {
        return { buffer: Buffer.from(arrayBuffer), contentType: "audio/mpeg" };
      }
    }
  } catch (googleErr: unknown) {
    console.warn("Google TTS fallback note:", getErrorMessage(googleErr));
  }
  return null;
}

async function fetchOrSynthesizeTts(
  trimmedText: string,
  voiceName: string,
  lang: string
): Promise<TtsSynthesisResult> {
  const cacheKey = `${voiceName}:${trimmedText}`;

  const cached = serverTtsCache.get(cacheKey);
  if (cached) {
    serverTtsCache.delete(cacheKey);
    serverTtsCache.set(cacheKey, cached);
    return { ...cached, fromCache: true };
  }

  const pending = activeTtsPromises.get(cacheKey);
  if (pending) {
    const inFlight = await pending;
    return { ...inFlight, fromCache: false };
  }

  const synthesizePromise = (async (): Promise<CachedTtsAudio> => {
    const audioBuffer = await synthesizeMicrosoftTts(trimmedText, voiceName).catch(() => null);
    if (audioBuffer && audioBuffer.length > 0) {
      return { buffer: audioBuffer, contentType: "audio/mpeg" };
    }

    const googleAudio = await synthesizeViaGoogleTts(trimmedText, lang);
    if (googleAudio) {
      return googleAudio;
    }

    throw new Error("All TTS engines failed to synthesize audio");
  })();

  activeTtsPromises.set(cacheKey, synthesizePromise);

  try {
    const result = await synthesizePromise;

    while (serverTtsCache.size >= MAX_SERVER_TTS_CACHE_ITEMS) {
      const oldestKey = serverTtsCache.keys().next().value;
      if (!oldestKey) break;
      serverTtsCache.delete(oldestKey);
    }

    serverTtsCache.set(cacheKey, result);
    return { ...result, fromCache: false };
  } finally {
    activeTtsPromises.delete(cacheKey);
  }
}

const getQueryString = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const handleTtsRequest = async (req: Request, res: Response): Promise<Response> => {
  try {
    const trimmedText = getQueryString(req.query.text);
    const lang = getQueryString(req.query.lang) || "zh-CN";
    const requestedVoice = getQueryString(req.query.voice);
    if (!trimmedText) {
      return res.status(400).json({ error: "No text provided" });
    }

    const voiceName =
      requestedVoice || (lang.startsWith("zh") ? "zh-CN-XiaoxiaoNeural" : "en-US-AriaNeural");

    const { buffer, contentType, fromCache } = await fetchOrSynthesizeTts(
      trimmedText,
      voiceName,
      lang
    );

    res.set({
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=604800, immutable",
      "X-Cache": fromCache ? "HIT" : "MISS",
      "X-TTS-Engine": "Microsoft-Neural-TTS",
    });
    return res.send(buffer);
  } catch (error: unknown) {
    const errorMsg = getErrorMessage(error);
    console.error("TTS error:", errorMsg);
    return res.status(500).json({ error: errorMsg });
  }
};

router.get(["/tts", "/proxy-tts"], handleTtsRequest);

export default router;
