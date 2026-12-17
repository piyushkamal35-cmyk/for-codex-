import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  Unsubscribe,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DISCOVER_MAX_SLOTS } from '../../constants';
import { db } from '../../firebase';
import { DiscoverItem } from './discoverTypes';

type DiscoverCollectionName = 'discoveredWords' | 'discoveredSentences';

interface DiscoverDeckSubscriptionConfig {
  uid: string;
  collectionName: DiscoverCollectionName;
  idPrefix: 'disc_w' | 'disc_s';
  initialPool: DiscoverItem[];
  getSeenSet: (uid: string) => Set<string>;
  isSeenItem: (item: DiscoverItem, seenSet: Set<string>) => boolean;
  onUpdate: (items: DiscoverItem[]) => void;
  saveCache: (uid: string, items: DiscoverItem[]) => void;
  onNeedsRefill: () => void;
}

export const subscribeDiscoverDeck = ({
  uid,
  collectionName,
  idPrefix,
  initialPool,
  getSeenSet,
  isSeenItem,
  onUpdate,
  saveCache,
  onNeedsRefill,
}: DiscoverDeckSubscriptionConfig): Unsubscribe => {
  const deckQuery = query(
    collection(db, collectionName),
    where('userId', '==', uid),
    limit(DISCOVER_MAX_SLOTS)
  );

  let refillTimer: ReturnType<typeof setTimeout> | null = null;

  const clearRefillTimer = (): void => {
    if (refillTimer) {
      clearTimeout(refillTimer);
      refillTimer = null;
    }
  };

  const unsubscribe = onSnapshot(
    deckQuery,
    (snapshot) => {
      const seenSet = getSeenSet(uid);
      const list = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as DiscoverItem[];

      const filteredList = list.filter((item) => {
        if (isSeenItem(item, seenSet)) {
          deleteDoc(doc(db, collectionName, item.id)).catch(console.warn);
          return false;
        }
        return true;
      });

      if (filteredList.length > 0) {
        const capped = filteredList.slice(0, DISCOVER_MAX_SLOTS);
        onUpdate(capped);
        saveCache(uid, capped);

        if (filteredList.length > DISCOVER_MAX_SLOTS) {
          const excessDocs = filteredList.slice(DISCOVER_MAX_SLOTS);
          const batch = writeBatch(db);
          excessDocs.forEach((d) => batch.delete(doc(db, collectionName, d.id)));
          batch.commit().catch(console.warn);
        } else if (filteredList.length < DISCOVER_MAX_SLOTS) {
          clearRefillTimer();
          refillTimer = setTimeout(() => {
            refillTimer = null;
            onNeedsRefill();
          }, 100);
        }
        return;
      }

      if (snapshot.metadata.fromCache === false) {
        const unswipedStarters = initialPool.filter((entry) => !isSeenItem(entry, seenSet));
        const seedPool = unswipedStarters.length >= 5 ? unswipedStarters : initialPool;
        const now = Date.now();
        const batch = writeBatch(db);
        const newDeck = seedPool.map((entry) => ({
          ...entry,
          id: `${idPrefix}_${now}_${Math.random().toString(36).slice(2, 7)}`,
          userId: uid,
          createdAt: now,
        }));

        newDeck.forEach((entry) => {
          batch.set(doc(db, collectionName, entry.id), entry);
        });
        batch.commit().catch(console.warn);
        onUpdate(newDeck);
        saveCache(uid, newDeck);
      }
    },
    (error: unknown) => console.warn(`${collectionName} listener fallback:`, error)
  );

  return () => {
    clearRefillTimer();
    unsubscribe();
  };
};
