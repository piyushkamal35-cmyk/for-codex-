import type { User } from 'firebase/auth';
import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { SavedQuizState } from '../hooks/useQuizSession';

const quizDoc = (uid: string) => doc(db, 'vocabulary', `quizState_${uid}`);
const localKey = (uid: string) => `pinyinpal_quiz_session_${uid}`;

export async function loadQuizState(user: User): Promise<SavedQuizState | null> {
  let data: Partial<SavedQuizState> | undefined;
  if (user.providerId === 'guest-device') {
    const saved = localStorage.getItem(localKey(user.uid));
    if (saved) data = JSON.parse(saved);
  } else {
    data = (await getDoc(quizDoc(user.uid))).data();
  }

  if (!Array.isArray(data?.questions) || data.quizFinished) return null;
  const index = data.currentQuestionIndex ?? 0;
  if (!Number.isInteger(index) || index < 0 || index >= data.questions.length) return null;
  return {
    quizMode: data.quizMode ?? null,
    questions: data.questions,
    currentQuestionIndex: index,
    answers: data.answers ?? {},
    quizFinished: false,
  };
}

export async function saveQuizState(user: User, state: SavedQuizState | null): Promise<void> {
  if (user.providerId === 'guest-device') {
    const key = localKey(user.uid);
    if (state) localStorage.setItem(key, JSON.stringify(state));
    else localStorage.removeItem(key);
    return;
  }

  if (state) await setDoc(quizDoc(user.uid), state);
  else await deleteDoc(quizDoc(user.uid));
}
