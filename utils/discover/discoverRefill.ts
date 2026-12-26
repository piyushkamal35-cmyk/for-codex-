import { doc, writeBatch } from 'firebase/firestore';
import { DISCOVER_MAX_SLOTS } from '../../constants';
import { db } from '../../firebase';
import { geminiService } from '../../geminiService';
import { VocabularyWord } from '../../types';
import { getSeenSentencesSet, getSeenWordsSet } from '../historyCache';
import { DiscoverItem } from './discoverTypes';

interface DiscoverPersistedItem extends DiscoverItem {
  userId: string;
  createdAt: number;
}

type WordCandidate = Pick<DiscoverItem, 'hanzi' | 'english'>;

const normalizeSentence = (text: string): string =>
  text.replace(/[！!？?。，,\s]/g, '').trim().toLowerCase();

const collectKnownWords = (
  wordGroups: WordCandidate[][],
  seenHistory: Set<string>
): Set<string> => {
  const known = new Set<string>(seenHistory);
  wordGroups.forEach((group) => {
    group.forEach((w) => {
      if (w.hanzi) known.add(w.hanzi.trim().toLowerCase());
      if (w.english) known.add(w.english.trim().toLowerCase());
    });
  });
  return known;
};

type DiscoverCollection = 'discoveredWords' | 'discoveredSentences';

const getRequestCount = (needed: number): number => Math.max(needed + 4, 8);

const persistGeneratedDiscoverItems = async (
  collectionName: DiscoverCollection,
  idPrefix: 'disc_w' | 'disc_s',
  userId: string,
  items: Omit<DiscoverItem, 'id'>[]
): Promise<DiscoverPersistedItem[]> => {
  const now = Date.now();
  const generatedWithIds: DiscoverPersistedItem[] = items.map((item) => ({
    id: `${idPrefix}_${now}_${Math.random().toString(36).slice(2, 7)}`,
    ...item,
    userId,
    createdAt: now,
  }));

  if (userId.startsWith('guest_')) return generatedWithIds;
  try {
    const batch = writeBatch(db);
    generatedWithIds.forEach((item) => {
      batch.set(doc(db, collectionName, item.id), item);
    });
    await batch.commit();
  } catch (dbErr: unknown) {
    console.warn(`Firestore batch write for ${collectionName} fallback locally:`, dbErr);
  }

  return generatedWithIds;
};

export const generateAndSaveDiscoveredWords = async (
  userId: string,
  words: VocabularyWord[],
  trashWords: VocabularyWord[],
  currentDiscoveredWords: DiscoverItem[]
): Promise<DiscoverItem[] | null> => {
  const needed = DISCOVER_MAX_SLOTS - currentDiscoveredWords.length;
  if (needed <= 0) return null;

  const allKnownWords = collectKnownWords(
    [words, trashWords, currentDiscoveredWords],
    getSeenWordsSet(userId)
  );

  const newWords = await geminiService.generateRandomWords(
    getRequestCount(needed),
    Array.from(allKnownWords)
  );

  const uniqueNewWords = newWords
    .filter(
      (item) =>
        item?.hanzi &&
        item.english &&
        !allKnownWords.has(item.hanzi.trim().toLowerCase()) &&
        !allKnownWords.has(item.english.trim().toLowerCase())
    )
    .slice(0, needed);

  if (uniqueNewWords.length === 0) return null;

  return persistGeneratedDiscoverItems('discoveredWords', 'disc_w', userId, uniqueNewWords);
};

export const generateAndSaveDiscoveredSentences = async (
  userId: string,
  words: VocabularyWord[],
  currentDiscoveredSentences: DiscoverItem[]
): Promise<DiscoverItem[] | null> => {
  const needed = DISCOVER_MAX_SLOTS - currentDiscoveredSentences.length;
  if (needed <= 0) return null;

  const allKnownSentenceNorms = new Set<string>(getSeenSentencesSet(userId));
  const rawSentenceList: string[] = [];

  [...words, ...currentDiscoveredSentences].forEach((entry) => {
    if (entry.hanzi) {
      allKnownSentenceNorms.add(normalizeSentence(entry.hanzi));
      rawSentenceList.push(entry.hanzi.trim());
    }
  });

  const newSentences = await geminiService.generateRandomSentences(
    getRequestCount(needed),
    rawSentenceList
  );

  const uniqueNewSentences = newSentences
    .filter((item) => {
      if (!item?.hanzi || !item.english) return false;
      const norm = normalizeSentence(item.hanzi);
      if (allKnownSentenceNorms.has(norm)) return false;
      for (const existing of allKnownSentenceNorms) {
        if (
          norm.length >= 5 &&
          existing.length >= 5 &&
          (norm.includes(existing) || existing.includes(norm))
        ) {
          return false;
        }
      }
      return true;
    })
    .slice(0, needed);

  if (uniqueNewSentences.length === 0) return null;

  return persistGeneratedDiscoverItems(
    'discoveredSentences',
    'disc_s',
    userId,
    uniqueNewSentences
  );
};
