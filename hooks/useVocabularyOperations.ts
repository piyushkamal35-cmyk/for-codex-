import { useState, useCallback, Dispatch, SetStateAction } from "react";
import { User } from "firebase/auth";
import { updateDoc, doc, getDoc } from "firebase/firestore";
import toast from "react-hot-toast";
import { VocabularyWord } from "../types";
import { db } from "../firebase";
import { geminiService } from "../geminiService";
import { calculateNextSRS } from "../utils";
import {
  createInitialWordPayload,
  isDuplicateWord,
  patchVocabCache,
  PredefinedWordInput,
  saveNewWordToFirestoreOrLocal,
  WordDetailsUpdate,
} from "../utils/vocabularyOpsHelpers";
import { useVocabularyTrashOps } from "./useVocabularyTrashOps";

interface UseVocabularyOperationsProps {
  user: User | null;
  words: VocabularyWord[];
  setWords: Dispatch<SetStateAction<VocabularyWord[]>>;
  incrementDailyWordCount: (word: string) => Promise<void>;
  addXP: (amount: number, reason: string) => Promise<void>;
}

interface UseVocabularyOperationsReturn {
  loading: boolean;
  addWord: (english: string) => Promise<boolean>;
  addPredefinedWord: (wordData: PredefinedWordInput) => Promise<void>;
  updateWordDetails: (id: string, updates: WordDetailsUpdate) => Promise<void>;
  deleteWord: (id: string) => Promise<void>;
  bulkDeleteWords: (ids: string[]) => Promise<void>;
  hardDeleteWord: (id: string) => Promise<void>;
  restoreWord: (id: string) => Promise<void>;
  bulkHardDelete: (ids: string[]) => Promise<void>;
  bulkRestore: (ids: string[]) => Promise<void>;
  toggleMastered: (id: string, silent?: boolean) => Promise<void>;
  updateWordSRS: (id: string, quality: number) => Promise<void>;
}

export const useVocabularyOperations = ({
  user,
  words,
  setWords,
  incrementDailyWordCount,
  addXP,
}: UseVocabularyOperationsProps): UseVocabularyOperationsReturn => {
  const [loading, setLoading] = useState(false);
  const trashOps = useVocabularyTrashOps(user, setWords);

  const hasExistingNormalizedWord = useCallback(
    (normalized: string): boolean => {
      if (!normalized) return true;
      if (isDuplicateWord(words, normalized)) {
        toast.error(`"${normalized}" is already in your list!`);
        return true;
      }
      return false;
    },
    [words]
  );

  const finalizeWordAddition = useCallback(
    async (normalized: string): Promise<void> => {
      await incrementDailyWordCount(normalized);
      await addXP(5, "New Word Added");
    },
    [incrementDailyWordCount, addXP]
  );

  const addWord = useCallback(
    async (english: string): Promise<boolean> => {
      if (!user) return false;
      const normalized = english.trim();
      if (hasExistingNormalizedWord(normalized)) return false;

      setLoading(true);
      const toastId = toast.loading(`Translating "${normalized}"...`);

      try {
        const translation = await geminiService.translateWord(normalized);
        const isSentence = Boolean(translation.isSentence);
        const finalEnglish = (translation.english && translation.english.trim()) || normalized;

        const newWordBase = createInitialWordPayload(user.uid, {
          english: finalEnglish,
          hanzi: translation.hanzi,
          pinyin: translation.pinyin,
          isSentence,
          example: translation.example,
          memorizationTip: translation.memorizationTip,
        });

        await saveNewWordToFirestoreOrLocal(user.uid, newWordBase, words, setWords, true);
        await finalizeWordAddition(normalized);
        toast.dismiss(toastId);
        return true;
      } catch (error: unknown) {
        console.error(error);
        const errorMessage =
          error instanceof Error && error.message
            ? error.message
            : "Failed to add word";
        toast.error(errorMessage, { id: toastId, duration: 4000 });
        return false;
      } finally {
        setLoading(false);
      }
    },
    [user, words, setWords, hasExistingNormalizedWord, finalizeWordAddition]
  );

  const addPredefinedWord = useCallback(
    async (wordData: PredefinedWordInput): Promise<void> => {
      if (!user) return;

      const normalized = wordData.english.trim();
      if (hasExistingNormalizedWord(normalized)) return;

      try {
        const isSentence =
          wordData.isSentence ??
          (/[?.!。？！]/.test(wordData.english) ||
            /[?.!。？！]/.test(wordData.hanzi) ||
            normalized.split(/\s+/).length >= 4);

        let example = isSentence ? "" : wordData.example || "";
        let memorizationTip = wordData.memorizationTip || "";

        if (!isSentence && (!example || !memorizationTip) && navigator.onLine) {
          try {
            const enriched = await geminiService.enrichWord(
              wordData.hanzi,
              wordData.pinyin,
              normalized
            );
            example = example || enriched.example || "";
            memorizationTip = memorizationTip || enriched.memorizationTip || "";
          } catch {}
        }

        const newWordBase = createInitialWordPayload(user.uid, {
          english: normalized,
          hanzi: wordData.hanzi,
          pinyin: wordData.pinyin,
          isSentence,
          example,
          memorizationTip,
        });

        await saveNewWordToFirestoreOrLocal(user.uid, newWordBase, words, setWords, false);
        await finalizeWordAddition(normalized);
      } catch (error: unknown) {
        console.error(error);
        toast.error("Failed to add word");
      }
    },
    [user, words, setWords, hasExistingNormalizedWord, finalizeWordAddition]
  );

  const updateWordDetails = useCallback(
    async (id: string, updates: WordDetailsUpdate): Promise<void> => {
      if (!user) return;
      try {
        const local = user.providerId === "guest-device";
        if (!local) await updateDoc(doc(db, "vocabulary", id), { ...updates });
        setWords((prev) => prev.map((w) => (w.id === id ? { ...w, ...updates } : w)));
        if (!local) patchVocabCache(user.uid, id, updates);
      } catch (e: unknown) {
        console.error("Failed to update word details in Firestore", e);
      }
    },
    [user, setWords]
  );

  const toggleMastered = useCallback(
    async (id: string, silent = false): Promise<void> => {
      if (!user) return;
      setWords((prev) => prev.map((w) => (w.id === id ? { ...w, mastered: !w.mastered } : w)));
      try {
        let current: boolean;
        if (user.providerId === "guest-device") {
          const word = words.find((w) => w.id === id);
          if (!word) return;
          current = word.mastered;
        } else {
          const wordRef = doc(db, "vocabulary", id);
          const snap = await getDoc(wordRef);
          if (!snap.exists()) {
            setWords((prev) => prev.map((w) => (w.id === id ? { ...w, mastered: !w.mastered } : w)));
            return;
          }
          current = Boolean(snap.data().mastered);
          await updateDoc(wordRef, { mastered: !current, userId: user.uid });
        }

        if (!silent) {
          if (!current) {
            await addXP(15, "Word Mastered");
            toast.success("Marked as Mastered! 🎉");
          } else {
            toast.success("Moved to Unmastered");
          }
        }
      } catch (e: unknown) {
        console.error(e);
        setWords((prev) => prev.map((w) => (w.id === id ? { ...w, mastered: !w.mastered } : w)));
        if (!silent) toast.error("Failed to update status");
      }
    },
    [user, words, addXP, setWords]
  );

  const updateWordSRS = useCallback(
    async (id: string, quality: number): Promise<void> => {
      if (!user) return;
      const initial = { interval: 0, easeFactor: 2.5, repetitions: 0 };
      if (user.providerId === "guest-device") {
        setWords((prev) => prev.map((word) => word.id === id
          ? { ...word, srs: calculateNextSRS(quality, word.srs || initial) }
          : word
        ));
        return;
      }
      try {
        const wordRef = doc(db, "vocabulary", id);
        const snap = await getDoc(wordRef);
        if (!snap.exists()) return;

        const word = snap.data() as VocabularyWord;
        const newSRS = calculateNextSRS(quality, word.srs || initial);
        await updateDoc(wordRef, { srs: newSRS });
      } catch (e: unknown) {
        console.error("Failed to update SRS", e);
      }
    },
    [user, setWords]
  );

  return {
    loading,
    addWord,
    addPredefinedWord,
    updateWordDetails,
    ...trashOps,
    toggleMastered,
    updateWordSRS,
  };
};
