import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { geminiService } from "../../geminiService";
import { getISTDateString } from "../../utils";
import { useAuth } from "../../contexts/AuthContext";
import { useVocabulary } from "../../contexts/VocabularyContext";
import { LessonContent, Stage } from "./types";
import { VocabularyWord } from "../../types";
import { useScheduledLesson } from "../../hooks/useScheduledLesson";
import { StoryGenerationSource } from "../../features/daily-story/types";
import confetti from "canvas-confetti";
import toast from "react-hot-toast";

const getLessonDate = (lesson: LessonContent): string | undefined =>
  lesson.targetDate || lesson.scheduledForDate || lesson.createdDateStr;

const preloadLessonAudio = (lesson: LessonContent) => {
  if (lesson.examples) {
    geminiService.preloadWords(lesson.examples.map((e) => e.hanzi));
  }
  if (lesson.exercise) {
    geminiService.preloadWords(lesson.exercise.map((e) => e.answer));
  }
};

const getWordEnglishLists = (words: VocabularyWord[]) => ({
  unmastered: words.filter((w) => !w.mastered).map((w) => w.english),
  mastered: words.filter((w) => w.mastered).map((w) => w.english),
});

const buildDailyLessonRecord = (
  data: LessonContent,
  todayString: string,
  source: StoryGenerationSource
): LessonContent => {
  const now = Date.now();
  return {
    ...data,
    storyDate: data.storyDate || todayString,
    formattedDate: data.formattedDate,
    isPregenerated: false,
    generatedAt: now,
    createdAt: now,
    targetDate: todayString,
    createdDateStr: todayString,
    generationSource: source,
    scheduledForDate: todayString,
  };
};

export const useDailyLessonSession = (
  onClose: () => void,
  completeDailyLesson?: () => void
) => {
  const [loading, setLoading] = useState(true);
  const [lesson, setLesson] = useState<LessonContent | null>(null);
  const [stage, setStage] = useState<Stage>("hook");
  const [activeConceptIndex, setActiveConceptIndex] = useState(0);
  const [practiceRevealed, setPracticeRevealed] = useState<Record<number, boolean>>({});
  const [practiceRatings, setPracticeRatings] = useState<Record<number, "got_it" | "review">>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [activeQuizQuestion, setActiveQuizQuestion] = useState(0);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [playingHanzi, setPlayingHanzi] = useState<string | null>(null);

  const { allWords, dailyLessonCompletedToday } = useVocabulary();
  const { user } = useAuth();
  const [isRegenerating, setIsRegenerating] = useState(false);
  const { cachedLesson, setCachedLesson } = useScheduledLesson();

  useEffect(() => {
    let isMounted = true;

    const applyLesson = (nextLesson: LessonContent, updateCache: boolean) => {
      setLesson(nextLesson);
      if (updateCache) {
        setCachedLesson(nextLesson);
      }
      preloadLessonAudio(nextLesson);
    };

    const fetchLesson = async () => {
      if (!user) return;

      const todayString = getISTDateString();

      if (cachedLesson && getLessonDate(cachedLesson) === todayString) {
        applyLesson(cachedLesson, false);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const lessonRef = doc(db, "dailyLessons", `${user.uid}_${todayString}`);
        const lessonSnap = await getDoc(lessonRef);

        if (lessonSnap.exists() && isMounted) {
          const existingLesson = lessonSnap.data() as LessonContent;
          if (getLessonDate(existingLesson) === todayString) {
            applyLesson(existingLesson, true);
            return;
          }
        }

        const { unmastered, mastered } = getWordEnglishLists(allWords);
        const generated = await geminiService.generateDailyLesson(unmastered, mastered, {
          targetDate: todayString,
          source: "automatic_today",
        });

        const lessonData = buildDailyLessonRecord(generated, todayString, "automatic_today");
        await setDoc(lessonRef, lessonData, { merge: true }).catch((e) =>
          console.warn("Firestore save warning:", e)
        );

        if (isMounted) {
          applyLesson(lessonData, true);
        }
      } catch (err) {
        console.error("Daily lesson load error:", err);
        toast.error("Failed to load daily lesson. Retrying...");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchLesson();

    return () => {
      isMounted = false;
    };
  }, [user, cachedLesson, allWords, setCachedLesson]);

  const speak = async (text: string, rate: number = 0.85) => {
    if (playingHanzi === text) {
      geminiService.cancelSpeech();
      setPlayingHanzi(null);
      return;
    }
    setPlayingHanzi(text);
    try {
      await geminiService.speak(text, "zh-CN", rate);
    } finally {
      setPlayingHanzi((current) => (current === text ? null : current));
    }
  };

  const handleSelectQuiz = (qIdx: number, option: string) => {
    if (isQuizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [qIdx]: option }));
  };

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"],
      });
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#10b981", "#3b82f6", "#f59e0b"],
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#ec4899", "#8b5cf6", "#6366f1"],
        });
      }, 250);
    } catch {}
  };

  const submitQuiz = () => {
    setIsQuizSubmitted(true);
    setStage("victory");
    triggerCelebration();
  };

  const handleFinishLesson = async () => {
    if (!lesson || saving) return;
    setSaving(true);
    try {
      triggerCelebration();
      if (completeDailyLesson) await completeDailyLesson();
      toast.success("Daily Lesson Mastered! Streak Extended 🔥");
      onClose();
    } catch {
      toast.error("Failed to save lesson progress.");
    } finally {
      setSaving(false);
    }
  };

  const getQuizScore = () => {
    if (!lesson?.quiz) return 0;
    return lesson.quiz.filter((q, idx) => quizAnswers[idx] === q.correctAnswer).length;
  };

  const handleRegenerateStory = async () => {
    if (isRegenerating) return;

    if (user) {
      try {
        const statsRef = doc(db, "vocabulary", `userStats_${user.uid}`);
        const snap = await getDoc(statsRef);
        const todayString = getISTDateString();
        const isDoneInFirebase = snap.exists() && snap.data().lastDailyLessonDate === todayString;

        if (!isDoneInFirebase && !dailyLessonCompletedToday) {
          toast("Please complete today's lesson first to generate a different story!", {
            icon: "🔒",
          });
          return;
        }
      } catch (err) {
        console.warn("Could not verify daily lesson status in Firebase:", err);
      }
    }

    setIsRegenerating(true);
    const toastId = toast.loading("Generating a different story...", { id: "story-regen" });

    try {
      const todayString = getISTDateString();
      const { unmastered, mastered } = getWordEnglishLists(allWords);
      const rawNewLesson = await geminiService.generateDailyLesson(unmastered, mastered, {
        targetDate: todayString,
        source: "manual_regeneration",
      });

      const newLesson = buildDailyLessonRecord(rawNewLesson, todayString, "manual_regeneration");

      if (user) {
        const lessonRef = doc(db, "dailyLessons", `${user.uid}_${todayString}`);
        await setDoc(lessonRef, newLesson, { merge: true }).catch((e) =>
          console.warn("Firestore save warning:", e)
        );
      }

      setCachedLesson(newLesson);
      setLesson(newLesson);
      setStage("hook");
      setActiveConceptIndex(0);
      setPracticeRevealed({});
      setPracticeRatings({});
      setQuizAnswers({});
      setActiveQuizQuestion(0);
      setIsQuizSubmitted(false);
      preloadLessonAudio(newLesson);
      toast.success("Fresh story generated & saved for today!", { id: toastId });
    } catch (err) {
      console.error("Failed to generate story:", err);
      toast.error("Could not generate a new story. Please try again.", { id: toastId });
    } finally {
      setIsRegenerating(false);
    }
  };

  return {
    loading,
    lesson,
    stage,
    setStage,
    activeConceptIndex,
    setActiveConceptIndex,
    practiceRevealed,
    setPracticeRevealed,
    practiceRatings,
    setPracticeRatings,
    quizAnswers,
    activeQuizQuestion,
    setActiveQuizQuestion,
    isQuizSubmitted,
    saving,
    playingHanzi,
    speak,
    handleSelectQuiz,
    submitQuiz,
    handleFinishLesson,
    getQuizScore,
    handleRegenerateStory,
    isRegenerating,
    dailyLessonCompletedToday,
  };
};
