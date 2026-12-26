import { type Dispatch, type SetStateAction, useState, useEffect, useMemo } from "react";
import { User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { VocabularyWord } from "../types";
import { db } from "../firebase";
import { VOCAB_CACHE_KEY, THIRTY_DAYS_MS } from "../constants";
import { debouncedStorageSet } from "../utils";
import { idbGet, idbSet } from "../utils/deviceIdentity";

interface UseVocabularyFirestoreReturn {
  words: VocabularyWord[];
  setWords: Dispatch<SetStateAction<VocabularyWord[]>>;
  trashWords: VocabularyWord[];
  setTrashWords: Dispatch<SetStateAction<VocabularyWord[]>>;
  initializing: boolean;
}

const readCachedStorage = (cacheKey: string): string | null => {
  try {
    return localStorage.getItem(cacheKey);
  } catch {
    return null;
  }
};

const parseCachedWords = (raw: string | null): VocabularyWord[] | null => {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VocabularyWord[]) : null;
  } catch (e: unknown) {
    console.error("Error parsing vocab cache", e);
    return null;
  }
};

export const useVocabularyFirestore = (
  user: User | null
): UseVocabularyFirestoreReturn => {
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [trashWords, setTrashWords] = useState<VocabularyWord[]>([]);
  const [initializing, setInitializing] = useState(true);
  const guestUid = user?.providerId === "guest-device" ? user.uid : null;
  const [loadedGuest, setLoadedGuest] = useState<string | null>(null);

  useEffect(() => {
    setLoadedGuest(null);
    if (!user) {
      setWords([]);
      setTrashWords([]);
      setInitializing(false);
      return;
    }

    let isCancelled = false;
    let hasSnapshotResolved = false;
    const cacheKey = VOCAB_CACHE_KEY(user.uid);
    setInitializing(true);

    const loadCachedData = async (): Promise<void> => {
      let parsedWords = parseCachedWords(readCachedStorage(cacheKey));

      if (!parsedWords || (!guestUid && parsedWords.length === 0)) {
        const idbWords = await idbGet<VocabularyWord[]>(cacheKey);
        if (Array.isArray(idbWords) && idbWords.length > 0) {
          parsedWords = idbWords;
          if (!guestUid) debouncedStorageSet(cacheKey, idbWords, 300);
        }
      }

      if (isCancelled || hasSnapshotResolved) return;
      if (guestUid) {
        const cutoff = Date.now() - THIRTY_DAYS_MS;
        setWords((parsedWords ?? []).filter((word) => !word.deletedAt || word.deletedAt > cutoff));
        setLoadedGuest(guestUid);
        setInitializing(false);
      } else if (parsedWords && parsedWords.length > 0) {
        setWords(parsedWords);
        setInitializing(false);
      }
    };

    void loadCachedData();
    if (guestUid) return () => { isCancelled = true; };

    const vocabQuery = query(
      collection(db, "vocabulary"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      vocabQuery,
      (snapshot) => {
        if (isCancelled) return;
        hasSnapshotResolved = true;
        const fetchedWords: VocabularyWord[] = [];
        const fetchedTrash: VocabularyWord[] = [];
        const now = Date.now();

        snapshot.docs.forEach((docSnap) => {
          if (docSnap.id === `userStats_${user.uid}`) return;
          const data = docSnap.data() as Omit<VocabularyWord, "id">;
          const word: VocabularyWord = { ...data, id: docSnap.id };

          if (word.deletedAt) {
            if (now - word.deletedAt > THIRTY_DAYS_MS) {
              deleteDoc(doc(db, "vocabulary", docSnap.id)).catch(console.error);
            } else {
              fetchedTrash.push(word);
            }
          } else {
            fetchedWords.push(word);
          }
        });

        fetchedWords.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        fetchedTrash.sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0));

        setWords(fetchedWords);
        setTrashWords(fetchedTrash);
        debouncedStorageSet(cacheKey, fetchedWords, 300);
        idbSet(cacheKey, fetchedWords).catch(() => {});
        setInitializing(false);
      },
      (error: unknown) => {
        if (isCancelled) return;
        hasSnapshotResolved = true;
        console.warn("Firestore listener fallback (offline/guest):", error);
        setInitializing(false);
      }
    );

    return () => {
      isCancelled = true;
      unsubscribe();
    };
  }, [user, guestUid]);

  useEffect(() => {
    if (!guestUid || guestUid !== loadedGuest) return;
    const key = VOCAB_CACHE_KEY(guestUid);
    try {
      localStorage.setItem(key, JSON.stringify(words));
    } catch (error) {
      console.warn("Saving the guest deck to IndexedDB only", error);
    }
    void idbSet(key, words);
  }, [guestUid, loadedGuest, words]);

  const deck = useMemo(() => {
    if (!guestUid) return { words, trashWords };
    return {
      words: words.filter((word) => !word.deletedAt),
      trashWords: words.filter((word) => word.deletedAt)
        .sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0)),
    };
  }, [guestUid, words, trashWords]);

  return {
    ...deck,
    setWords,
    setTrashWords,
    initializing,
  };
};
