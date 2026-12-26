import { hasBackend, resolveApiUrl } from "../utils/apiUrl";
import { Capacitor, registerPlugin } from "@capacitor/core";
import toast from "react-hot-toast";

const pronunciation = registerPlugin<{
  speak(options: { text: string; lang: string; rate: number }): Promise<void>;
  stop(): Promise<void>;
}>("Pronunciation");

class AudioService {
  private currentAudio: HTMLAudioElement | null = null;
  private activePlaybackId = 0;
  private audioBlobCache: Map<string, string> = new Map();
  private activePreloadRequests: Map<string, Promise<string | null>> = new Map();
  private readonly maxCacheSize = 80;

  private revokeBlobUrl(url: string): void {
    try {
      URL.revokeObjectURL(url);
    } catch {
    }
  }

  private buildCacheKey(spokenText: string, lang: string, voice?: string): string {
    return `${voice || lang}:${spokenText}`;
  }

  public clearAudioCache(): void {
    for (const [, url] of this.audioBlobCache.entries()) {
      this.revokeBlobUrl(url);
    }
    this.audioBlobCache.clear();
    this.activePreloadRequests.clear();
  }

  private cleanSpokenText(text: string): string {
    return text
      .replace(/[[({（].*?[\])}）]/g, "")
      .replace(/\|.*/g, "")
      .trim();
  }

  private buildTtsUrl(text: string, lang: string, voice?: string): string {
    const queryParams = new URLSearchParams({ text, lang });
    if (voice) queryParams.set("voice", voice);
    return resolveApiUrl(`/api/tts?${queryParams.toString()}`);
  }

  async preloadAudio(text: string, lang = "zh-CN", voice?: string): Promise<string | null> {
    const spokenText = this.cleanSpokenText(text);
    if (!spokenText || !hasBackend() || !navigator.onLine) return null;

    const cacheKey = this.buildCacheKey(spokenText, lang, voice);
    const existingUrl = this.audioBlobCache.get(cacheKey);
    if (existingUrl) {
      this.audioBlobCache.delete(cacheKey);
      this.audioBlobCache.set(cacheKey, existingUrl);
      return existingUrl;
    }

    const inflightRequest = this.activePreloadRequests.get(cacheKey);
    if (inflightRequest) {
      return inflightRequest;
    }

    const fetchPromise = (async (): Promise<string | null> => {
      try {
        const response = await fetch(this.buildTtsUrl(spokenText, lang, voice));
        if (!response.ok) return null;

        const blob = await response.blob();
        if (blob.size === 0) return null;

        const blobUrl = URL.createObjectURL(blob);

        if (this.audioBlobCache.size >= this.maxCacheSize) {
          const oldestKey = this.audioBlobCache.keys().next().value;
          if (oldestKey) {
            const oldUrl = this.audioBlobCache.get(oldestKey);
            if (oldUrl) this.revokeBlobUrl(oldUrl);
            this.audioBlobCache.delete(oldestKey);
          }
        }

        this.audioBlobCache.set(cacheKey, blobUrl);
        return blobUrl;
      } catch {
        return null;
      } finally {
        this.activePreloadRequests.delete(cacheKey);
      }
    })();

    this.activePreloadRequests.set(cacheKey, fetchPromise);
    return fetchPromise;
  }

  preloadWords(words: (string | { hanzi?: string })[], lang = "zh-CN", voice?: string): void {
    if (words.length === 0 || !hasBackend() || !navigator.onLine) return;

    const texts = words
      .map((w) => (typeof w === "string" ? w : w.hanzi || ""))
      .filter((t) => Boolean(t.trim()));

    const runQueue = async (): Promise<void> => {
      for (let i = 0; i < texts.length; i += 4) {
        const batch = texts.slice(i, i + 4);
        await Promise.all(batch.map((text) => this.preloadAudio(text, lang, voice)));
        await new Promise<void>((resolve) => setTimeout(resolve, 80));
      }
    };

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      window.requestIdleCallback(() => void runQueue(), { timeout: 3000 });
    } else {
      setTimeout(() => void runQueue(), 100);
    }
  }

  cancelSpeech(): void {
    this.activePlaybackId++;
    if (Capacitor.isPluginAvailable("Pronunciation")) void pronunciation.stop().catch(() => {});

    if (this.currentAudio) {
      try {
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
        this.currentAudio.src = "";
        this.currentAudio.removeAttribute("src");
      } catch {}
      this.currentAudio = null;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  }

  async speak(text: string, lang = "zh-CN", rate = 0.9, voice?: string): Promise<void> {
    this.cancelSpeech();

    const spokenText = this.cleanSpokenText(text);
    if (!spokenText) return;

    const currentSessionId = this.activePlaybackId;

    return new Promise<void>((resolve) => {
      let isResolved = false;
      const finish = (): void => {
        if (isResolved) return;
        isResolved = true;
        if (this.activePlaybackId === currentSessionId) {
          this.currentAudio = null;
        }
        resolve();
      };

      const handleAudioError = (): void => {
        if (this.activePlaybackId !== currentSessionId) {
          finish();
          return;
        }
        this.currentAudio = null;
        if (Capacitor.isPluginAvailable("Pronunciation")) {
          void pronunciation.speak({ text: spokenText, lang, rate }).catch(() => {
            if (currentSessionId !== this.activePlaybackId) return;
            toast.error("Check the installed voices in Android text-to-speech settings.", { id: "voice" });
          }).finally(finish);
        } else {
          this.playBrowserFallback(spokenText, lang, rate, currentSessionId, finish);
        }
      };

      if (!hasBackend() || !navigator.onLine) {
        handleAudioError();
        return;
      }
      try {
        const cacheKey = this.buildCacheKey(spokenText, lang, voice);
        const blobUrl = this.audioBlobCache.get(cacheKey);
        const audioUrl = blobUrl || this.buildTtsUrl(spokenText, lang, voice);

        if (this.activePlaybackId !== currentSessionId) {
          finish();
          return;
        }

        const audio = new Audio(audioUrl);
        audio.playbackRate = rate;
        this.currentAudio = audio;

        audio.onended = () => finish();
        audio.onerror = handleAudioError;

        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(handleAudioError);
        }

        if (!blobUrl) {
          this.preloadAudio(spokenText, lang, voice).catch(() => {});
        }
      } catch {
        handleAudioError();
      }
    });
  }

  private playBrowserFallback(
    text: string,
    lang: string,
    rate: number,
    sessionId: number,
    onDone: () => void
  ): void {
    if (
      this.activePlaybackId !== sessionId ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      onDone();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;

      const voices = window.speechSynthesis.getVoices();
      const zhVoice = voices.find(
        (v) =>
          v.lang.toLowerCase().includes("zh") ||
          v.lang.toLowerCase().includes("cn") ||
          v.name.toLowerCase().includes("chinese")
      );
      if (zhVoice) {
        utterance.voice = zhVoice;
      }

      utterance.onend = () => onDone();
      utterance.onerror = () => onDone();

      if (this.activePlaybackId === sessionId) {
        window.speechSynthesis.speak(utterance);
      } else {
        onDone();
      }
    } catch {
      onDone();
    }
  }
}

export const audioService = new AudioService();
