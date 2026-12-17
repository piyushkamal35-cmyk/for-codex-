import { debouncedStorageSet } from "../utils";

const WORDS_KEY_PREFIX = "pinyinpal_seen_words_history_";
const SENTENCES_KEY_PREFIX = "pinyinpal_seen_sentences_history_";
const MAX_HISTORY_ITEMS = 500;

const seenWordsMemoryCache = new Map<string, Set<string>>();
const seenSentencesMemoryCache = new Map<string, Set<string>>();

const parseStoredStringList = (raw: string | null): string[] => {
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is string => typeof item === "string");
};

const getOrLoadHistorySet = (
  cache: Map<string, Set<string>>,
  keyPrefix: string,
  uid: string
): Set<string> => {
  const cached = cache.get(uid);
  if (cached) return cached;

  try {
    const raw = localStorage.getItem(`${keyPrefix}${uid}`);
    const set = new Set<string>(parseStoredStringList(raw));
    cache.set(uid, set);
    return set;
  } catch {
    const set = new Set<string>();
    cache.set(uid, set);
    return set;
  }
};

const recordHistoryItem = (
  cache: Map<string, Set<string>>,
  keyPrefix: string,
  uid: string,
  rawValue: string,
  normalize: (value: string) => string
): void => {
  try {
    const set = getOrLoadHistorySet(cache, keyPrefix, uid);
    const clean = normalize(rawValue);
    if (!clean || set.has(clean)) return;
    set.add(clean);
    const arr = Array.from(set).slice(-MAX_HISTORY_ITEMS);
    debouncedStorageSet(`${keyPrefix}${uid}`, arr, 300);
  } catch (e: unknown) {
    console.warn("Error saving seen history:", e);
  }
};

export const getSeenWordsSet = (uid: string): Set<string> =>
  getOrLoadHistorySet(seenWordsMemoryCache, WORDS_KEY_PREFIX, uid);

export const recordSeenWordInHistory = (uid: string, wordStr: string): void =>
  recordHistoryItem(seenWordsMemoryCache, WORDS_KEY_PREFIX, uid, wordStr, (value) =>
    value.trim().toLowerCase()
  );

export const getSeenSentencesSet = (uid: string): Set<string> =>
  getOrLoadHistorySet(seenSentencesMemoryCache, SENTENCES_KEY_PREFIX, uid);

export const recordSeenSentenceInHistory = (uid: string, sentStr: string): void =>
  recordHistoryItem(seenSentencesMemoryCache, SENTENCES_KEY_PREFIX, uid, sentStr, (value) =>
    value.replace(/[！!？?。，,\s]/g, "").trim().toLowerCase()
  );
