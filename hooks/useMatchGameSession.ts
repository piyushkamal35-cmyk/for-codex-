import { useState, useEffect } from 'react';
import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { VocabularyWord } from '../types';
import { QuestionItem, QuizOption, QuestionCountMode } from '../components/match/types';
import { shuffleArray } from '../utils/matchSoundEffects';

export interface MatchSessionData {
  questions: QuestionItem[];
  currentIndex: number;
  attempts: number;
  correctMatches: number;
  mode: string;
  updatedAt: number;
}

interface UseMatchGameSessionReturn {
  personalBest: number | null;
  savedSession: MatchSessionData | null;
  isLoadingSession: boolean;
  saveSessionState: (
    qs: QuestionItem[],
    cIdx: number,
    att: number,
    corr: number
  ) => Promise<void>;
  clearSavedSession: () => Promise<void>;
  updatePersonalBest: (time: number) => boolean;
  buildQuestions: (
    words: VocabularyWord[],
    selectedMode: QuestionCountMode
  ) => QuestionItem[];
}

const getBestStorageKey = (userId?: string): string =>
  `pinyinpal_match_best_${userId || 'guest'}`;

const getSessionStorageKey = (userId?: string): string =>
  `pinyinpal_match_session_${userId || 'guest'}`;

const getMatchSessionDocRef = (userId: string) => doc(db, 'vocabulary', `matchSession_${userId}`);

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

const isValidMatchSession = (data: unknown): data is MatchSessionData => {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Partial<MatchSessionData>;
  return (
    Array.isArray(candidate.questions) &&
    typeof candidate.currentIndex === 'number' &&
    candidate.currentIndex < candidate.questions.length
  );
};

export const useMatchGameSession = (
  userId?: string,
  mode = 'hanzi-english'
): UseMatchGameSessionReturn => {
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const [savedSession, setSavedSession] = useState<MatchSessionData | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const cloudUserId = userId?.startsWith('guest_') ? undefined : userId;

  useEffect(() => {
    let isMounted = true;

    const loadSessionAndBest = async (): Promise<void> => {
      const savedBest = readStorage(getBestStorageKey(userId));
      if (savedBest) {
        const parsedBest = parseFloat(savedBest);
        if (Number.isFinite(parsedBest)) {
          setPersonalBest(parsedBest);
        }
      }

      const localSession = readStorage(getSessionStorageKey(userId));
      if (localSession) {
        try {
          const parsed: unknown = JSON.parse(localSession);
          if (isValidMatchSession(parsed)) {
            setSavedSession(parsed);
          }
        } catch (e: unknown) {
          console.error('Failed to parse local match session', e);
        }
      }

      if (cloudUserId) {
        try {
          const snap = await getDoc(getMatchSessionDocRef(cloudUserId));
          if (isMounted && snap.exists()) {
            const data: unknown = snap.data();
            if (isValidMatchSession(data)) {
              setSavedSession(data);
            }
          }
        } catch (e: unknown) {
          console.error('Failed to load Firebase match session', e);
        }
      }

      if (isMounted) setIsLoadingSession(false);
    };

    void loadSessionAndBest();

    return () => {
      isMounted = false;
    };
  }, [userId, cloudUserId]);

  const saveSessionState = async (
    qs: QuestionItem[],
    cIdx: number,
    att: number,
    corr: number
  ): Promise<void> => {
    const sessionData: MatchSessionData = {
      questions: qs,
      currentIndex: cIdx,
      attempts: att,
      correctMatches: corr,
      mode,
      updatedAt: Date.now(),
    };

    writeStorage(getSessionStorageKey(userId), JSON.stringify(sessionData));

    if (cloudUserId) {
      try {
        await setDoc(getMatchSessionDocRef(cloudUserId), sessionData);
      } catch (e: unknown) {
        console.error('Failed saving session to Firebase', e);
      }
    }
  };

  const clearSavedSession = async (): Promise<void> => {
    removeStorage(getSessionStorageKey(userId));
    setSavedSession(null);
    if (cloudUserId) {
      try {
        await deleteDoc(getMatchSessionDocRef(cloudUserId));
      } catch (e: unknown) {
        console.error('Failed clearing session from Firebase', e);
      }
    }
  };

  const updatePersonalBest = (time: number): boolean => {
    if (personalBest === null || time < personalBest) {
      writeStorage(getBestStorageKey(userId), time.toString());
      setPersonalBest(time);
      return true;
    }
    return false;
  };

  const buildQuestions = (
    words: VocabularyWord[],
    selectedMode: QuestionCountMode
  ): QuestionItem[] => {
    let pool = [...words];

    if (selectedMode === 'unmastered') {
      const unmasteredList = words.filter((w) => !w.mastered);
      pool = unmasteredList.length >= 2 ? unmasteredList : words;
    }

    const numericLimit = Number(selectedMode);
    const targetCount =
      Number.isFinite(numericLimit) && numericLimit > 0
        ? Math.min(numericLimit, pool.length)
        : pool.length;

    const selectedTargetWords = shuffleArray<VocabularyWord>(pool).slice(0, targetCount);

    return selectedTargetWords.map((word) => {
      const distractorPool = words.filter((w) => w.id !== word.id);
      const shuffledDistractors = shuffleArray<VocabularyWord>(distractorPool).slice(0, 3);

      const options: QuizOption[] = [
        { id: `${word.id}-correct`, text: word.english, isCorrect: true },
        ...shuffledDistractors.map((dw, idx) => ({
          id: `${dw.id}-distractor-${idx}`,
          text: dw.english,
          isCorrect: false,
        })),
      ];

      return {
        id: `q-${word.id}`,
        word,
        options: shuffleArray(options),
      };
    });
  };

  return {
    personalBest,
    savedSession,
    isLoadingSession,
    saveSessionState,
    clearSavedSession,
    updatePersonalBest,
    buildQuestions,
  };
};
