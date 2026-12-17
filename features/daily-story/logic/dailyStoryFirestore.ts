import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../../firebase";
import { geminiService } from "../../../geminiService";
import { EnrichedDailyStory, StoryGenerationSource } from "../types";
import { formatStoryPayload, validateStoryForDate } from "../helpers/storyValidator";

const getDailyLessonDocRef = (uid: string, dateStr: string) =>
  doc(db, "dailyLessons", `${uid}_${dateStr}`);

export const fetchStoryFromFirestore = async (
  uid: string,
  dateStr: string
): Promise<EnrichedDailyStory | null> => {
  try {
    const snap = await getDoc(getDailyLessonDocRef(uid, dateStr));
    if (!snap.exists()) return null;

    const validation = validateStoryForDate(snap.data(), dateStr);
    return validation.story;
  } catch (err) {
    console.warn("Firestore story fetch warning:", err);
    return null;
  }
};

export const saveStoryToFirestore = async (
  uid: string,
  dateStr: string,
  story: EnrichedDailyStory
): Promise<void> => {
  await setDoc(getDailyLessonDocRef(uid, dateStr), story, { merge: true });
};

export const generateAndPersistStory = async (
  uid: string,
  targetDate: string,
  unmasteredWords: string[],
  masteredWords: string[],
  source: StoryGenerationSource
): Promise<EnrichedDailyStory> => {
  const rawLesson = await geminiService.generateDailyLesson(
    unmasteredWords,
    masteredWords,
    { targetDate, source }
  );

  const enrichedStory = formatStoryPayload(rawLesson, targetDate, source);
  await saveStoryToFirestore(uid, targetDate, enrichedStory);

  if (enrichedStory.examples?.length) {
    geminiService.preloadWords(enrichedStory.examples.map((e) => e.hanzi));
  }
  if (enrichedStory.exercise?.length) {
    geminiService.preloadWords(enrichedStory.exercise.map((e) => e.answer));
  }

  return enrichedStory;
};
