import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import { geminiService } from "../geminiService";
import { LessonContent } from "../components/dailyLesson/types";

interface LessonCheckResult {
  exists: boolean;
  lesson: LessonContent | null;
}

const getDailyLessonDocRef = (uid: string, dateStr: string) =>
  doc(db, "dailyLessons", `${uid}_${dateStr}`);

export const checkLessonExistsInFirestore = async (
  uid: string,
  dateStr: string
): Promise<LessonCheckResult> => {
  try {
    const snap = await getDoc(getDailyLessonDocRef(uid, dateStr));
    if (snap.exists()) {
      return { exists: true, lesson: snap.data() as LessonContent };
    }
    return { exists: false, lesson: null };
  } catch (err: unknown) {
    console.warn("Error checking Firestore for daily lesson:", err);
    return { exists: false, lesson: null };
  }
};

export const pregenerateLessonForDate = async (
  uid: string,
  dateStr: string,
  unmasteredWords: string[],
  masteredWords: string[],
  source = "automatic_today"
): Promise<LessonContent> => {
  const lessonData = await geminiService.generateDailyLesson(
    unmasteredWords,
    masteredWords,
    { targetDate: dateStr, source }
  );

  const now = Date.now();
  const payload: LessonContent = {
    ...lessonData,
    storyDate: lessonData.storyDate || dateStr,
    formattedDate: lessonData.formattedDate,
    isPregenerated: false,
    generatedAt: now,
    createdAt: now,
    targetDate: dateStr,
    createdDateStr: dateStr,
    generationSource: source,
    scheduledForDate: dateStr,
  };

  await setDoc(getDailyLessonDocRef(uid, dateStr), payload, { merge: true });

  if (payload.examples) {
    geminiService.preloadWords(payload.examples.map((e) => e.hanzi));
  }
  if (payload.exercise) {
    geminiService.preloadWords(payload.exercise.map((e) => e.answer));
  }

  return payload;
};

const getMillisecondsUntilISTMidnight = (): number => {
  const now = new Date();
  const nowISTString = now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
  const nowIST = new Date(nowISTString);

  const nextMidnightIST = new Date(nowIST);
  nextMidnightIST.setHours(24, 0, 0, 0);

  const diffMs = nextMidnightIST.getTime() - nowIST.getTime();
  return Math.max(1000, diffMs);
};

export const scheduleISTMidnightRefresh = (
  onTrigger: () => void
): (() => void) => {
  if (typeof window === "undefined") {
    return () => {};
  }

  const delayMs = getMillisecondsUntilISTMidnight();
  const timerId = window.setTimeout(onTrigger, delayMs);

  return () => window.clearTimeout(timerId);
};
