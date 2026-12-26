import { Dispatch, SetStateAction } from "react";
import { addDoc, collection } from "firebase/firestore";
import { VOCAB_CACHE_KEY } from "../constants";
import { db } from "../firebase";
import { VocabularyWord } from "../types";
import { idbSet } from "./deviceIdentity";

export interface PredefinedWordInput {
  english: string;
  hanzi: string;
  pinyin: string;
  isSentence?: boolean;
  example?: string;
  memorizationTip?: string;
}

export interface WordDetailsUpdate {
  example?: string;
  memorizationTip?: string;
}

type NewWordDocument = Omit<VocabularyWord, "id"> & {
  userId: string;
};

export const isDuplicateWord = (
  words: VocabularyWord[],
  normalizedEnglish: string
): boolean =>
  words.some(
    (w) => w.english.trim().toLowerCase() === normalizedEnglish.toLowerCase()
  );

export const createInitialWordPayload = (
  userId: string,
  data: PredefinedWordInput & { isSentence: boolean }
): NewWordDocument => {
  const now = Date.now();
  return {
    english: data.english,
    hanzi: data.hanzi,
    pinyin: data.pinyin,
    isSentence: data.isSentence,
    example: data.isSentence ? "" : data.example || "",
    memorizationTip: data.memorizationTip || "",
    mastered: false,
    createdAt: now,
    userId,
    srs: {
      interval: 0,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewDate: now,
    },
  };
};

const prependUniqueWord = (
  list: VocabularyWord[],
  word: VocabularyWord,
  localId: string
): VocabularyWord[] => [word, ...list.filter((w) => w.id !== localId && w.id !== word.id)];

export const saveNewWordToFirestoreOrLocal = async (
  userId: string,
  newWordBase: NewWordDocument,
  words: VocabularyWord[],
  setWords: Dispatch<SetStateAction<VocabularyWord[]>>,
  syncLocalOnSuccess: boolean
): Promise<void> => {
  const localId = `local_w_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const localWord: VocabularyWord = { id: localId, ...newWordBase };
  if (userId.startsWith("guest_")) {
    setWords((prev) => [localWord, ...prev]);
    return;
  }
  let firestoreSucceeded = false;

  try {
    const docRef = await addDoc(collection(db, "vocabulary"), newWordBase);
    localWord.id = docRef.id;
    firestoreSucceeded = true;
  } catch (dbErr: unknown) {
    console.warn("Firestore write skipped, storing locally/guest:", dbErr);
  }

  if (syncLocalOnSuccess || !firestoreSucceeded) {
    setWords((prev) => prependUniqueWord(prev, localWord, localId));
    const updatedWords = prependUniqueWord(words, localWord, localId);
    const cacheKey = VOCAB_CACHE_KEY(userId);
    try {
      localStorage.setItem(cacheKey, JSON.stringify(updatedWords));
    } catch {
    }
    idbSet(cacheKey, updatedWords).catch(() => {});
  }
};

export const patchVocabCache = (
  userId: string,
  id: string,
  updates: WordDetailsUpdate
): void => {
  const cacheKey = VOCAB_CACHE_KEY(userId);
  try {
    const cached = localStorage.getItem(cacheKey);
    if (!cached) return;

    const parsed: unknown = JSON.parse(cached);
    const updatedList = Array.isArray(parsed)
      ? (parsed as VocabularyWord[]).map((w) => (w.id === id ? { ...w, ...updates } : w))
      : [];
    localStorage.setItem(cacheKey, JSON.stringify(updatedList));
  } catch {
  }
};
