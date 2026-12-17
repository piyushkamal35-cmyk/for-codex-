import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../../firebase';
import { DiscoverItem } from './discoverTypes';

type DiscoverCollection = 'discoveredWords' | 'discoveredSentences';

const deleteDiscoverDoc = async (
  collectionName: DiscoverCollection,
  userId: string,
  id: string,
  hanzi?: string
): Promise<void> => {
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (e: unknown) {
    console.warn(`[Dashboard/Swipe] deleteDoc by ID error for ${collectionName}:`, e);
  }

  if (!hanzi) return;

  try {
    const q = query(
      collection(db, collectionName),
      where('userId', '==', userId),
      where('hanzi', '==', hanzi)
    );
    const snap = await getDocs(q);
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (err: unknown) {
    console.warn(`[Dashboard/Swipe] Error deleting ${collectionName} by hanzi query:`, err);
  }
};

export const deleteDiscoverWordDoc = (
  userId: string,
  id: string,
  hanzi?: string
): Promise<void> => deleteDiscoverDoc('discoveredWords', userId, id, hanzi);

export const deleteDiscoverSentenceDoc = (
  userId: string,
  id: string,
  hanzi?: string
): Promise<void> => deleteDiscoverDoc('discoveredSentences', userId, id, hanzi);

export const clearAllDiscoverBuffersInDb = async (
  discoveredWords: DiscoverItem[],
  discoveredSentences: DiscoverItem[]
): Promise<void> => {
  if (discoveredWords.length === 0 && discoveredSentences.length === 0) return;

  try {
    const batch = writeBatch(db);
    discoveredWords.forEach((word) => {
      batch.delete(doc(db, 'discoveredWords', word.id));
    });
    discoveredSentences.forEach((sentence) => {
      batch.delete(doc(db, 'discoveredSentences', sentence.id));
    });
    await batch.commit();
  } catch (e: unknown) {
    console.warn('Cleared discover buffer in DB error:', e);
  }
};
