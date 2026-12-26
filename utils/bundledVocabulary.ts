import { initialDefaultWords } from "../data/initialVocabulary";
import { FALLBACK_SENTENCES_POOL, FALLBACK_WORDS_POOL, OFFLINE_DICTIONARY } from "../data/serverFallbacks";
import { STARTER_SUGGESTIONS } from "../data/starterSuggestions";
import type { DiscoverItem } from "./discover/discoverTypes";

const dictionary = Object.entries(OFFLINE_DICTIONARY).map(([english, entry]) => ({ english, ...entry }));
const words = [...STARTER_SUGGESTIONS, ...initialDefaultWords, ...FALLBACK_WORDS_POOL, ...dictionary];

const asDeck = (items: Omit<DiscoverItem, "id">[], prefix: string): DiscoverItem[] => {
  const unique = new Map(items.map(item => [item.hanzi, item]));
  return Array.from(unique.values(), (item, i) => ({ ...item, id: `${prefix}_${i}` }));
};

export const bundledWords = asDeck(words, "word");
export const bundledSentences = asDeck(FALLBACK_SENTENCES_POOL, "sentence");

export const findBundledWord = (text: string) => {
  const query = text.trim().toLowerCase();
  const matches = (entry: Omit<DiscoverItem, "id">) =>
    entry.english.toLowerCase() === query || entry.hanzi === query;
  const word = words.find(matches);
  if (word) return { ...word, isSentence: false };
  const sentence = FALLBACK_SENTENCES_POOL.find(matches);
  return sentence && { ...sentence, isSentence: true };
};
