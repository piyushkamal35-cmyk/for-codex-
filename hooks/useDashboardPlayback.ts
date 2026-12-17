import { useState, useRef, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { VocabularyWord, FilterType } from "../types";
import { geminiService } from "../geminiService";
import { playDashboardSound } from "../utils/dashboardSound";

interface UseDashboardPlaybackReturn {
  isPlayingAll: boolean;
  playingWordId: string | null;
  handlePlayAll: () => Promise<void>;
  handleSpeakWord: (word: VocabularyWord) => Promise<void>;
}

export const useDashboardPlayback = (
  words: VocabularyWord[],
  allWords: VocabularyWord[],
  filter: FilterType,
  recordPlayAll: () => Promise<void>
): UseDashboardPlaybackReturn => {
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);
  const stopPlaybackRef = useRef(false);
  const isPlayingAllRef = useRef(false);
  const playingWordIdRef = useRef<string | null>(null);

  const updatePlayingWordId = useCallback((id: string | null): void => {
    playingWordIdRef.current = id;
    setPlayingWordId(id);
  }, []);

  const resetPlaybackEngine = useCallback((): void => {
    stopPlaybackRef.current = true;
    isPlayingAllRef.current = false;
    geminiService.cancelSpeech();
  }, []);

  const stopPlayback = useCallback((): void => {
    resetPlaybackEngine();
    setIsPlayingAll(false);
    updatePlayingWordId(null);
    playDashboardSound("stop");
    toast("Playback stopped", { icon: "⏹️" });
  }, [resetPlaybackEngine, updatePlayingWordId]);

  useEffect(() => {
    return () => {
      resetPlaybackEngine();
    };
  }, [resetPlaybackEngine]);

  useEffect(() => {
    if (isPlayingAllRef.current) {
      stopPlayback();
    }
  }, [filter, stopPlayback]);

  const handlePlayAll = useCallback(async (): Promise<void> => {
    if (isPlayingAllRef.current) {
      stopPlayback();
      return;
    }

    const isSunday = new Date().getDay() === 0;
    const playList = isSunday ? allWords : words;

    if (playList.length === 0) {
      toast.error("No words to play.");
      return;
    }

    isPlayingAllRef.current = true;
    setIsPlayingAll(true);
    stopPlaybackRef.current = false;
    playDashboardSound("start");

    const message = isSunday
      ? `Sunday Challenge! Playing all ${playList.length} words...`
      : `Playing ${playList.length} words...`;
    toast.success(message, { icon: isSunday ? "🌟" : "🔊" });

    for (const word of playList) {
      if (stopPlaybackRef.current) break;

      updatePlayingWordId(word.id);
      const element = document.getElementById(`word-card-${word.id}`);
      element?.scrollIntoView({ behavior: "smooth", block: "center" });

      await geminiService.speak(word.hanzi);

      if (stopPlaybackRef.current) break;
      await new Promise<void>((resolve) => setTimeout(resolve, 800));
    }

    if (!stopPlaybackRef.current) {
      await recordPlayAll();
      playDashboardSound("stop");
      toast("Playback finished", { icon: "✅" });
    }

    isPlayingAllRef.current = false;
    setIsPlayingAll(false);
    updatePlayingWordId(null);
  }, [allWords, words, recordPlayAll, stopPlayback, updatePlayingWordId]);

  const handleSpeakWord = useCallback(
    async (word: VocabularyWord): Promise<void> => {
      if (playingWordIdRef.current === word.id) {
        updatePlayingWordId(null);
        geminiService.cancelSpeech();
        return;
      }

      updatePlayingWordId(word.id);
      try {
        await geminiService.speak(word.hanzi);
      } finally {
        if (playingWordIdRef.current === word.id) {
          updatePlayingWordId(null);
        }
      }
    },
    [updatePlayingWordId]
  );

  return {
    isPlayingAll,
    playingWordId,
    handlePlayAll,
    handleSpeakWord,
  };
};
