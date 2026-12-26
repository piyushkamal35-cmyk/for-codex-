import type { User } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { FALLBACK_LESSON } from "../../data/serverFallbacks";
import type { StoryGenerationSource } from "../../features/daily-story/types";
import { db } from "../../firebase";
import { hasBackend } from "../../utils/apiUrl";
import type { LessonContent } from "./types";

const lessonKey = (uid: string) => `pinyinpal_daily_lesson_${uid}`;

export const getLocalLesson = (user: User, today: string): LessonContent | null => {
  if (user.providerId === "guest-device") {
    try {
      const saved = localStorage.getItem(lessonKey(user.uid));
      const lesson: LessonContent | null = saved && JSON.parse(saved);
      if (lesson?.targetDate === today) return lesson;
    } catch (error) {
      console.warn("Could not read the saved lesson", error);
    }
  }

  if (!hasBackend() || !navigator.onLine) {
    return { ...FALLBACK_LESSON, storyDate: today, targetDate: today };
  }
  return null;
};

export const saveDailyLesson = async (
  user: User,
  data: LessonContent,
  today: string,
  source: StoryGenerationSource
): Promise<LessonContent> => {
  const now = Date.now();
  const lesson = {
    ...data,
    storyDate: data.storyDate || today,
    isPregenerated: false,
    generatedAt: now,
    createdAt: now,
    targetDate: today,
    createdDateStr: today,
    generationSource: source,
    scheduledForDate: today,
  };
  try {
    if (user.providerId === "guest-device") {
      localStorage.setItem(lessonKey(user.uid), JSON.stringify(lesson));
    } else {
      await setDoc(doc(db, "dailyLessons", `${user.uid}_${today}`), lesson, { merge: true });
    }
  } catch (error) {
    console.warn("Could not save the daily lesson", error);
  }
  return lesson;
};
