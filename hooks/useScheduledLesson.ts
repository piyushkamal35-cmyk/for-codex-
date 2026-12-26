import { type Dispatch, type SetStateAction, useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useVocabulary } from "../contexts/VocabularyContext";
import { LessonContent } from "../components/dailyLesson/types";
import { getLocalLesson } from "../components/dailyLesson/lessonStorage";
import { getISTDateString } from "../utils";
import {
  checkLessonExistsInFirestore,
  pregenerateLessonForDate,
  scheduleISTMidnightRefresh,
} from "../utils/dailyLessonScheduler";

interface UseScheduledLessonReturn {
  isLessonReadyToday: boolean;
  cachedLesson: LessonContent | null;
  setCachedLesson: Dispatch<SetStateAction<LessonContent | null>>;
}

export const useScheduledLesson = (): UseScheduledLessonReturn => {
  const { user } = useAuth();
  const { allWords } = useVocabulary();

  const [isLessonReadyToday, setIsLessonReadyToday] = useState(false);
  const [cachedLesson, setCachedLesson] = useState<LessonContent | null>(null);
  const isPreGeneratingRef = useRef(false);
  const isMountedRef = useRef(true);

  const wordsRef = useRef(allWords);
  wordsRef.current = allWords;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const checkTodayStatus = useCallback(async (): Promise<void> => {
    if (!user) return;
    const today = getISTDateString();
    const localLesson = getLocalLesson(user, today);
    if (localLesson || user.providerId === "guest-device") {
      setIsLessonReadyToday(Boolean(localLesson));
      setCachedLesson(localLesson);
      return;
    }
    const { exists, lesson } = await checkLessonExistsInFirestore(user.uid, today);
    if (!isMountedRef.current) return;

    const storyDate = lesson
      ? lesson.storyDate || lesson.targetDate || lesson.scheduledForDate || lesson.createdDateStr
      : null;

    if (exists && lesson && storyDate === today) {
      setIsLessonReadyToday(true);
      setCachedLesson(lesson);
      return;
    }

    setIsLessonReadyToday(false);
    setCachedLesson(null);

    if (wordsRef.current.length === 0 || isPreGeneratingRef.current) return;

    isPreGeneratingRef.current = true;
    const unmastered = wordsRef.current.filter((w) => !w.mastered).map((w) => w.english);
    const mastered = wordsRef.current.filter((w) => w.mastered).map((w) => w.english);

    try {
      const newLesson = await pregenerateLessonForDate(
        user.uid,
        today,
        unmastered,
        mastered,
        "automatic_today"
      );
      if (!isMountedRef.current) return;
      setIsLessonReadyToday(true);
      setCachedLesson(newLesson);
    } catch (err: unknown) {
      console.warn("Background generation note:", err);
    } finally {
      isPreGeneratingRef.current = false;
    }
  }, [user]);

  useEffect(() => {
    void checkTodayStatus();
  }, [checkTodayStatus]);

  useEffect(() => {
    return scheduleISTMidnightRefresh(() => {
      void checkTodayStatus();
    });
  }, [checkTodayStatus]);

  return {
    isLessonReadyToday,
    cachedLesson,
    setCachedLesson,
  };
};
