import { useState, useEffect, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../../contexts/AuthContext";
import { useVocabulary } from "../../../contexts/VocabularyContext";
import type { VocabularyWord } from "../../../types";
import { EnrichedDailyStory } from "../types";
import {
  getTodayISTDateString,
  getISTMidnightRemainingMs,
} from "../helpers/dateHelpers";
import { validateStoryForDate } from "../helpers/storyValidator";
import {
  fetchStoryFromFirestore,
  generateAndPersistStory,
} from "./dailyStoryFirestore";

const splitWordLists = (words: VocabularyWord[]) => ({
  unmastered: words.filter((w) => !w.mastered).map((w) => w.english),
  mastered: words.filter((w) => w.mastered).map((w) => w.english),
});

export const useDailyStoryVerification = () => {
  const { user } = useAuth();
  const { allWords } = useVocabulary();

  const [story, setStory] = useState<EnrichedDailyStory | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const wordsRef = useRef(allWords);
  wordsRef.current = allWords;

  const isGeneratingRef = useRef(false);
  isGeneratingRef.current = isGenerating;

  const verifyAndSyncTodayStory = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const todayStr = getTodayISTDateString();
    setIsLoading(true);

    try {
      const storedStory = await fetchStoryFromFirestore(user.uid, todayStr);
      const validation = validateStoryForDate(storedStory, todayStr);

      if (validation.isValidToday && validation.story) {
        setStory(validation.story);
        return;
      }

      if (!wordsRef.current.length || isGeneratingRef.current) {
        return;
      }

      setIsGenerating(true);
      const { unmastered, mastered } = splitWordLists(wordsRef.current);

      try {
        const newStory = await generateAndPersistStory(
          user.uid,
          todayStr,
          unmastered,
          mastered,
          "automatic_today"
        );
        setStory(newStory);
      } catch (err) {
        console.warn("Automatic story generation notice:", err);
      } finally {
        setIsGenerating(false);
      }
    } catch (err) {
      console.warn("Daily story verification error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    verifyAndSyncTodayStory();
  }, [verifyAndSyncTodayStory]);

  useEffect(() => {
    const remainingMs = getISTMidnightRemainingMs();
    const timerId = window.setTimeout(() => {
      setStory(null);
      verifyAndSyncTodayStory();
    }, remainingMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [verifyAndSyncTodayStory]);

  const regenerateStoryToday = useCallback(async (): Promise<EnrichedDailyStory | null> => {
    if (!user) return null;
    const todayStr = getTodayISTDateString();
    const toastId = toast.loading("Generating a different story...", { id: "story-regen" });

    try {
      setIsGenerating(true);
      const { unmastered, mastered } = splitWordLists(wordsRef.current);

      const freshStory = await generateAndPersistStory(
        user.uid,
        todayStr,
        unmastered,
        mastered,
        "manual_regeneration"
      );

      setStory(freshStory);
      toast.success("Fresh story generated & saved for today!", { id: toastId });
      return freshStory;
    } catch (err) {
      console.error("Manual story regeneration error:", err);
      toast.error("Could not generate a new story. Please try again.", { id: toastId });
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, [user]);

  return {
    story,
    setStory,
    isLoading,
    isGenerating,
    verifyAndSyncTodayStory,
    regenerateStoryToday,
    currentISTDate: getTodayISTDateString(),
  };
};
