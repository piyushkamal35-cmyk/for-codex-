import { type Dispatch, type MutableRefObject, type SetStateAction, useState, useEffect, useCallback, useRef } from 'react';
import { User } from 'firebase/auth';
import { VocabularyWord } from '../types';
import { DISCOVER_MAX_SLOTS } from '../constants';
import { initialDefaultWords, initialDefaultSentences } from '../data/initialVocabulary';
import {
  getSeenWordsSet,
  recordSeenWordInHistory,
  getSeenSentencesSet,
  recordSeenSentenceInHistory,
} from '../utils/historyCache';
import { DiscoverItem } from '../utils/discover/discoverTypes';
import {
  performDiscoverQueueCleanup,
  getCachedDiscoverWords,
  getCachedDiscoverSentences,
  saveCachedDiscoverWords,
  saveCachedDiscoverSentences,
} from '../utils/discover/discoverStorage';
import {
  generateAndSaveDiscoveredWords,
  generateAndSaveDiscoveredSentences,
} from '../utils/discover/discoverRefill';
import {
  deleteDiscoverWordDoc,
  deleteDiscoverSentenceDoc,
  clearAllDiscoverBuffersInDb,
} from '../utils/discover/discoverRemoval';
import { subscribeDiscoverDeck } from '../utils/discover/discoverSubscription';
import { hasBackend } from '../utils/apiUrl';
import { bundledWords, bundledSentences } from '../utils/bundledVocabulary';

interface UseDiscoverQueueReturn {
  discoveredWords: DiscoverItem[];
  discoveredSentences: DiscoverItem[];
  isRefillingWords: boolean;
  isRefillingSentences: boolean;
  refillDiscoverWords: () => Promise<void>;
  refillDiscoverSentences: () => Promise<void>;
  removeDiscoveredWord: (id: string, hanziFallback?: string) => Promise<void>;
  removeDiscoveredSentence: (id: string, hanziFallback?: string) => Promise<void>;
  refreshDiscoverBuffer: () => Promise<void>;
}

interface DeckRefillConfig {
  uid: string;
  isRefillingRef: MutableRefObject<boolean>;
  lastRefillTimeRef: MutableRefObject<number>;
  itemsRef: MutableRefObject<DiscoverItem[]>;
  setIsRefilling: Dispatch<SetStateAction<boolean>>;
  setItems: Dispatch<SetStateAction<DiscoverItem[]>>;
  saveCache: (uid: string, items: DiscoverItem[]) => void;
  runGenerate: () => Promise<DiscoverItem[] | null>;
  errorLabel: string;
}

const executeDeckRefill = async ({
  uid,
  isRefillingRef,
  lastRefillTimeRef,
  itemsRef,
  setIsRefilling,
  setItems,
  saveCache,
  runGenerate,
  errorLabel,
}: DeckRefillConfig): Promise<void> => {
  if (isRefillingRef.current || !navigator.onLine || !hasBackend()) return;
  if (Date.now() - lastRefillTimeRef.current < 6000) return;
  if (itemsRef.current.length >= DISCOVER_MAX_SLOTS) return;

  lastRefillTimeRef.current = Date.now();
  isRefillingRef.current = true;
  setIsRefilling(true);
  try {
    const generated = await runGenerate();
    if (generated && generated.length > 0) {
      setItems((prev) => {
        const combined = [...prev, ...generated].slice(0, DISCOVER_MAX_SLOTS);
        saveCache(uid, combined);
        return combined;
      });
    }
  } catch (e: unknown) {
    console.warn(`Failed to refill ${errorLabel}:`, e);
  } finally {
    isRefillingRef.current = false;
    setIsRefilling(false);
  }
};

const isWordSeen = (item: DiscoverItem, seenWords: Set<string>): boolean => {
  const hanzi = item.hanzi.trim().toLowerCase();
  const english = item.english.trim().toLowerCase();
  return seenWords.has(hanzi) || (Boolean(english) && seenWords.has(english));
};

const isSentenceSeen = (item: DiscoverItem, seenSentences: Set<string>): boolean => {
  const clean = item.hanzi.replace(/[！!？?。，,\s]/g, '').trim().toLowerCase();
  return seenSentences.has(clean);
};

export const useDiscoverQueue = (
  user: User | null,
  words: VocabularyWord[],
  trashWords: VocabularyWord[],
  initializing: boolean
): UseDiscoverQueueReturn => {
  const [discoveredWords, setDiscoveredWords] = useState<DiscoverItem[]>([]);
  const [discoveredSentences, setDiscoveredSentences] = useState<DiscoverItem[]>([]);
  const [isRefillingWords, setIsRefillingWords] = useState(false);
  const [isRefillingSentences, setIsRefillingSentences] = useState(false);

  const wordsRef = useRef(words);
  wordsRef.current = words;
  const trashWordsRef = useRef(trashWords);
  trashWordsRef.current = trashWords;
  const discoveredWordsRef = useRef(discoveredWords);
  discoveredWordsRef.current = discoveredWords;
  const discoveredSentencesRef = useRef(discoveredSentences);
  discoveredSentencesRef.current = discoveredSentences;
  const isRefillingWordsRef = useRef(isRefillingWords);
  isRefillingWordsRef.current = isRefillingWords;
  const isRefillingSentencesRef = useRef(isRefillingSentences);
  isRefillingSentencesRef.current = isRefillingSentences;
  const lastWordsRefillTimeRef = useRef(0);
  const lastSentencesRefillTimeRef = useRef(0);
  const refillWordsCallbackRef = useRef<() => Promise<void>>(async () => {});
  const refillSentencesCallbackRef = useRef<() => Promise<void>>(async () => {});

  const refillDiscoverWords = useCallback(async (): Promise<void> => {
    if (!user) return;
    await executeDeckRefill({
      uid: user.uid,
      isRefillingRef: isRefillingWordsRef,
      lastRefillTimeRef: lastWordsRefillTimeRef,
      itemsRef: discoveredWordsRef,
      setIsRefilling: setIsRefillingWords,
      setItems: setDiscoveredWords,
      saveCache: saveCachedDiscoverWords,
      runGenerate: () =>
        generateAndSaveDiscoveredWords(
          user.uid,
          wordsRef.current,
          trashWordsRef.current,
          discoveredWordsRef.current
        ),
      errorLabel: 'discover words',
    });
  }, [user]);

  const refillDiscoverSentences = useCallback(async (): Promise<void> => {
    if (!user) return;
    await executeDeckRefill({
      uid: user.uid,
      isRefillingRef: isRefillingSentencesRef,
      lastRefillTimeRef: lastSentencesRefillTimeRef,
      itemsRef: discoveredSentencesRef,
      setIsRefilling: setIsRefillingSentences,
      setItems: setDiscoveredSentences,
      saveCache: saveCachedDiscoverSentences,
      runGenerate: () =>
        generateAndSaveDiscoveredSentences(
          user.uid,
          wordsRef.current,
          discoveredSentencesRef.current
        ),
      errorLabel: 'discover sentences',
    });
  }, [user]);

  refillWordsCallbackRef.current = refillDiscoverWords;
  refillSentencesCallbackRef.current = refillDiscoverSentences;

  useEffect(() => {
    if (!user) {
      setDiscoveredWords([]);
      setDiscoveredSentences([]);
      return;
    }

    if (user.providerId === 'guest-device' || !hasBackend()) {
      const seenWords = getSeenWordsSet(user.uid);
      const seenSentences = getSeenSentencesSet(user.uid);
      setDiscoveredWords(bundledWords.filter(item => !isWordSeen(item, seenWords)));
      setDiscoveredSentences(bundledSentences.filter(item => !isSentenceSeen(item, seenSentences)));
      return;
    }
    performDiscoverQueueCleanup(user.uid);
    setDiscoveredWords(getCachedDiscoverWords(user.uid));
    setDiscoveredSentences(getCachedDiscoverSentences(user.uid));

    const unsubscribeDiscWords = subscribeDiscoverDeck({
      uid: user.uid,
      collectionName: 'discoveredWords',
      idPrefix: 'disc_w',
      initialPool: initialDefaultWords,
      getSeenSet: getSeenWordsSet,
      isSeenItem: isWordSeen,
      onUpdate: setDiscoveredWords,
      saveCache: saveCachedDiscoverWords,
      onNeedsRefill: () => {
        if (!isRefillingWordsRef.current) {
          void refillWordsCallbackRef.current();
        }
      },
    });

    const unsubscribeDiscSentences = subscribeDiscoverDeck({
      uid: user.uid,
      collectionName: 'discoveredSentences',
      idPrefix: 'disc_s',
      initialPool: initialDefaultSentences,
      getSeenSet: getSeenSentencesSet,
      isSeenItem: isSentenceSeen,
      onUpdate: setDiscoveredSentences,
      saveCache: saveCachedDiscoverSentences,
      onNeedsRefill: () => {
        if (!isRefillingSentencesRef.current) {
          void refillSentencesCallbackRef.current();
        }
      },
    });

    return () => {
      unsubscribeDiscWords();
      unsubscribeDiscSentences();
    };
  }, [user]);

  const removeDiscoveredWord = useCallback(
    async (id: string, hanziFallback?: string): Promise<void> => {
      const item = discoveredWordsRef.current.find((w) => w.id === id);
      const hanzi = item?.hanzi || hanziFallback;
      const english = item?.english;

      if (user && hanzi) {
        recordSeenWordInHistory(user.uid, hanzi);
        if (english) recordSeenWordInHistory(user.uid, english);
      }

      setDiscoveredWords((prev) => {
        const next = prev.filter((w) => w.id !== id && (!hanzi || w.hanzi !== hanzi));
        if (user) saveCachedDiscoverWords(user.uid, next);
        return next;
      });

      if (user && user.providerId !== 'guest-device' && hasBackend()) {
        await deleteDiscoverWordDoc(user.uid, id, hanzi);
      }
    },
    [user]
  );

  const removeDiscoveredSentence = useCallback(
    async (id: string, hanziFallback?: string): Promise<void> => {
      const item = discoveredSentencesRef.current.find((s) => s.id === id);
      const hanzi = item?.hanzi || hanziFallback;

      if (user && hanzi) {
        recordSeenSentenceInHistory(user.uid, hanzi);
      }

      setDiscoveredSentences((prev) => {
        const next = prev.filter((s) => s.id !== id && (!hanzi || s.hanzi !== hanzi));
        if (user) saveCachedDiscoverSentences(user.uid, next);
        return next;
      });

      if (user && user.providerId !== 'guest-device' && hasBackend()) {
        await deleteDiscoverSentenceDoc(user.uid, id, hanzi);
      }
    },
    [user]
  );

  const refreshDiscoverBuffer = useCallback(async (): Promise<void> => {
    if (!user) return;
    if (user.providerId === 'guest-device' || !hasBackend()) {
      setDiscoveredWords(bundledWords);
      setDiscoveredSentences(bundledSentences);
      return;
    }
    const currentWords = discoveredWordsRef.current;
    const currentSentences = discoveredSentencesRef.current;
    setDiscoveredWords([]);
    setDiscoveredSentences([]);
    try {
      localStorage.removeItem(`pinyinpal_discovered_${user.uid}`);
      localStorage.removeItem(`pinyinpal_discovered_sentences_${user.uid}`);
    } catch {
    }
    await clearAllDiscoverBuffersInDb(currentWords, currentSentences);
  }, [user]);

  useEffect(() => {
    if (user && !initializing && discoveredWords.length < DISCOVER_MAX_SLOTS && !isRefillingWords) {
      const timer = setTimeout(() => void refillDiscoverWords(), 50);
      return () => clearTimeout(timer);
    }
  }, [user, initializing, discoveredWords.length, isRefillingWords, refillDiscoverWords]);

  useEffect(() => {
    if (
      user &&
      !initializing &&
      discoveredSentences.length < DISCOVER_MAX_SLOTS &&
      !isRefillingSentences
    ) {
      const timer = setTimeout(() => void refillDiscoverSentences(), 50);
      return () => clearTimeout(timer);
    }
  }, [
    user,
    initializing,
    discoveredSentences.length,
    isRefillingSentences,
    refillDiscoverSentences,
  ]);

  const existing = new Set(words.map(word => word.hanzi));
  return {
    discoveredWords: discoveredWords.filter(item => !existing.has(item.hanzi)),
    discoveredSentences: discoveredSentences.filter(item => !existing.has(item.hanzi)),
    isRefillingWords,
    isRefillingSentences,
    refillDiscoverWords,
    refillDiscoverSentences,
    removeDiscoveredWord,
    removeDiscoveredSentence,
    refreshDiscoverBuffer,
  };
};
