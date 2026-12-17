import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { VocabularyWord, QuizMode } from '../types';
import { geminiService } from '../geminiService';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';

export interface QuizQuestion {
  word: VocabularyWord;
  options: string[];
  correctAnswer: string;
}

export interface SavedQuizState {
  quizMode: QuizMode | null;
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  answers: Record<number, string>;
  quizFinished: boolean;
}

interface UseQuizSessionParams {
  words: VocabularyWord[];
  onClose: () => void;
  addXP: (amount: number, reason: string) => void;
  updateWordSRS: (id: string, quality: number) => void;
}

function getQuizStateDocRef(uid: string) {
  return doc(db, 'vocabulary', `quizState_${uid}`);
}

function shuffleItems<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function getQuizPool(words: VocabularyWord[], mode: QuizMode | null): VocabularyWord[] {
  return mode === QuizMode.UNMASTERED_ONLY ? words.filter((word) => !word.mastered) : words;
}

function countCorrectAnswers(questions: QuizQuestion[], answers: Record<number, string>): number {
  return Object.entries(answers).filter(
    ([index, answer]) => questions[Number(index)]?.correctAnswer === answer
  ).length;
}

export function useQuizSession({ words, onClose, addXP, updateWordSRS }: UseQuizSessionParams) {
  const { user } = useAuth();
  const [quizMode, setQuizMode] = useState<QuizMode | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [loadingState, setLoadingState] = useState(true);
  const [savedQuizState, setSavedQuizState] = useState<SavedQuizState | null>(null);

  const correctCount = countCorrectAnswers(questions, answers);
  const wrongQuestions = questions.filter(
    (q, index) => answers[index] && answers[index] !== q.correctAnswer
  );

  useEffect(() => {
    let isMounted = true;

    const loadState = async () => {
      if (!user) {
        setLoadingState(false);
        return;
      }
      try {
        const snap = await getDoc(getQuizStateDocRef(user.uid));
        if (isMounted && snap.exists()) {
          const data = snap.data() as Partial<SavedQuizState>;
          if (Array.isArray(data.questions) && data.questions.length > 0 && !data.quizFinished) {
            setSavedQuizState({
              quizMode: data.quizMode ?? null,
              questions: data.questions,
              currentQuestionIndex: data.currentQuestionIndex ?? 0,
              answers: data.answers ?? {},
              quizFinished: false,
            });
          }
        }
      } catch (e) {
        console.error('Failed to load quiz state', e);
      } finally {
        if (isMounted) setLoadingState(false);
      }
    };

    void loadState();
    return () => {
      isMounted = false;
    };
  }, [user]);

  useEffect(() => {
    const saveState = async () => {
      if (!user || !quizStarted) return;
      try {
        const docRef = getQuizStateDocRef(user.uid);
        if (quizFinished) {
          await deleteDoc(docRef);
          return;
        }
        await setDoc(docRef, { quizMode, questions, currentQuestionIndex, answers, quizFinished });
      } catch (e) {
        console.error('Failed to save quiz state', e);
      }
    };
    void saveState();
  }, [user, quizStarted, quizMode, questions, currentQuestionIndex, answers, quizFinished]);

  useEffect(() => {
    let isCancelled = false;
    if (!quizStarted || quizFinished || currentQuestionIndex >= questions.length) {
      return;
    }

    const currentWord = questions[currentQuestionIndex]?.word;
    const nextWord = questions[currentQuestionIndex + 1]?.word;

    if (nextWord?.hanzi) {
      geminiService.preloadAudio(nextWord.hanzi).catch(() => {});
    }

    if (!currentWord?.hanzi) return;

    const timer = setTimeout(async () => {
      if (isCancelled) return;
      setIsPlayingAudio(true);
      try {
        await geminiService.speak(currentWord.hanzi);
      } finally {
        if (!isCancelled) {
          setIsPlayingAudio(false);
        }
      }
    }, 200);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [quizStarted, quizFinished, currentQuestionIndex, questions]);

  const handleSpeak = async (text: string) => {
    if (isPlayingAudio) {
      geminiService.cancelSpeech();
      setIsPlayingAudio(false);
      return;
    }
    setIsPlayingAudio(true);
    try {
      await geminiService.speak(text);
    } finally {
      setIsPlayingAudio(false);
    }
  };

  const generateQuestions = (mode: QuizMode | null, specificWords?: VocabularyWord[]) => {
    const wordsToQuiz = specificWords || getQuizPool(words, mode);

    if (!specificWords && wordsToQuiz.length < 4) {
      toast.error('Not enough words to create a quiz. You need at least 4 words.');
      onClose();
      return;
    }

    if (specificWords && specificWords.length === 0) {
      toast.success('No incorrect words to retry!');
      return;
    }

    const shuffledWords = shuffleItems(wordsToQuiz);
    const generated: QuizQuestion[] = shuffledWords.map((word) => {
      const correctAnswer = word.english;
      const distractors = words
        .filter((w) => w.id !== word.id && w.english !== correctAnswer)
        .map((w) => w.english);
      const incorrectOptions = shuffleItems(Array.from(new Set<string>(distractors))).slice(0, 3);
      return {
        word,
        options: shuffleItems([...incorrectOptions, correctAnswer]),
        correctAnswer,
      };
    });

    setQuestions(generated);
    setQuizStarted(true);
    setQuizFinished(false);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setCurrentStreak(0);
    if (mode) setQuizMode(mode);
  };

  const finishQuiz = (finalAnswers: Record<number, string>, triggerConfetti = false) => {
    setQuizFinished(true);
    if (triggerConfetti) {
      try {
        confetti({
          particleCount: 75,
          spread: 65,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6'],
        });
      } catch {}
    }
    const finalCorrectCount = countCorrectAnswers(questions, finalAnswers);
    if (finalCorrectCount > 0) addXP(finalCorrectCount * 2, 'Quiz Completed');
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      return;
    }
    finishQuiz(answers);
  };

  const handleOptionClick = (option: string) => {
    if (answers[currentQuestionIndex]) return;

    const current = questions[currentQuestionIndex];
    const isCorrect = option === current.correctAnswer;
    const nextAnswers = { ...answers, [currentQuestionIndex]: option };
    setAnswers(nextAnswers);

    if (!isCorrect) {
      setCurrentStreak(0);
      updateWordSRS(current.word.id, 1);
      return;
    }

    updateWordSRS(current.word.id, 5);
    setCurrentStreak((prev) => prev + 1);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      return;
    }

    finishQuiz(nextAnswers, true);
  };

  const handleRetryIncorrect = () => {
    generateQuestions(
      quizMode,
      wrongQuestions.map((q) => q.word)
    );
  };

  const handleResumeSavedQuiz = () => {
    if (!savedQuizState) return;
    setQuizMode(savedQuizState.quizMode);
    setQuestions(savedQuizState.questions);
    setCurrentQuestionIndex(savedQuizState.currentQuestionIndex);
    setAnswers(savedQuizState.answers);
    setQuizStarted(true);
    setQuizFinished(false);
    setSavedQuizState(null);
  };

  const handleDiscardSavedQuiz = async () => {
    setSavedQuizState(null);
    if (!user) return;
    try {
      await deleteDoc(getQuizStateDocRef(user.uid));
    } catch (e) {
      console.error('Failed to discard saved quiz', e);
    }
  };

  const handleSelectMode = (mode: QuizMode) => {
    setQuizMode(mode);
    generateQuestions(mode);
  };

  return {
    questions,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    answers,
    quizStarted,
    quizFinished,
    isPlayingAudio,
    currentStreak,
    loadingState,
    savedQuizState,
    correctCount,
    wrongQuestions,
    currentQuestion: questions[currentQuestionIndex],
    selectedOption: answers[currentQuestionIndex],
    handleSpeak,
    handleSelectMode,
    handleResumeSavedQuiz,
    handleDiscardSavedQuiz,
    handleNextQuestion,
    handleOptionClick,
    handleRetryIncorrect,
  };
}
