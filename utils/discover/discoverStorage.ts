import { collection, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { DISCOVER_MAX_SLOTS } from '../../constants';
import { initialDefaultSentences, initialDefaultWords } from '../../data/initialVocabulary';
import { db } from '../../firebase';
import { debouncedStorageSet } from '../../utils';
import { DiscoverItem } from './discoverTypes';

const WORDS_CACHE_KEY = (uid: string): string => `pinyinpal_discovered_${uid}`;
const SENTENCES_CACHE_KEY = (uid: string): string => `pinyinpal_discovered_sentences_${uid}`;

const readStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
  }
};

const removeStorage = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch {
  }
};

const cleanupDiscoverCollection = async (
  collectionName: 'discoveredWords' | 'discoveredSentences',
  uid: string
): Promise<void> => {
  try {
    const snap = await getDocs(
      query(collection(db, collectionName), where('userId', '==', uid))
    );
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (err: unknown) {
    console.warn(`Discover ${collectionName} cleanup error:`, err);
  }
};

const getCachedDiscoverItems = (
  storageKey: string,
  defaults: DiscoverItem[]
): DiscoverItem[] => {
  const cached = readStorage(storageKey);
  if (cached) {
    try {
      const parsed: unknown = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return (parsed as DiscoverItem[]).slice(0, DISCOVER_MAX_SLOTS);
      }
    } catch {
      debouncedStorageSet(storageKey, defaults, 300);
      return defaults;
    }
  }

  debouncedStorageSet(storageKey, defaults, 300);
  return defaults;
};

export const performDiscoverQueueCleanup = async (uid: string): Promise<void> => {
  const cleanupKey = `pinyinpal_discover_cleaned_v21_${uid}`;
  if (readStorage(cleanupKey)) return;

  await cleanupDiscoverCollection('discoveredWords', uid);
  await cleanupDiscoverCollection('discoveredSentences', uid);

  removeStorage(WORDS_CACHE_KEY(uid));
  removeStorage(SENTENCES_CACHE_KEY(uid));
  writeStorage(cleanupKey, 'true');
};

export const getCachedDiscoverWords = (uid: string): DiscoverItem[] =>
  getCachedDiscoverItems(WORDS_CACHE_KEY(uid), initialDefaultWords);

export const getCachedDiscoverSentences = (uid: string): DiscoverItem[] =>
  getCachedDiscoverItems(SENTENCES_CACHE_KEY(uid), initialDefaultSentences);

export const saveCachedDiscoverWords = (uid: string, items: DiscoverItem[]): void => {
  debouncedStorageSet(WORDS_CACHE_KEY(uid), items, 300);
};

export const saveCachedDiscoverSentences = (uid: string, items: DiscoverItem[]): void => {
  debouncedStorageSet(SENTENCES_CACHE_KEY(uid), items, 300);
};
