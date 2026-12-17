import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles } from "lucide-react";
import { Stage, DailyLessonModalProps } from "./dailyLesson/types";
import { DailyLessonHeader } from "./dailyLesson/DailyLessonHeader";
import { LessonHookStage } from "./dailyLesson/LessonHookStage";
import { LessonConceptsStage } from "./dailyLesson/LessonConceptsStage";
import { LessonPracticeStage } from "./dailyLesson/LessonPracticeStage";
import { LessonQuizStage } from "./dailyLesson/LessonQuizStage";
import { LessonVictoryStage } from "./dailyLesson/LessonVictoryStage";
import { useDailyLessonSession } from "./dailyLesson/useDailyLessonSession";
import { toPinyinOnly } from "./dailyLesson/pinyinHelper";

const LESSON_STAGES: readonly { id: Stage; label: string }[] = [
  { id: "hook", label: "Overview" },
  { id: "concepts", label: "Core Cards" },
  { id: "practice", label: "Recall Gym" },
  { id: "quiz", label: "Mastery Quiz" },
];

export const DailyLessonModal: React.FC<DailyLessonModalProps> = ({
  onClose,
  completeDailyLesson,
}) => {
  const {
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
  } = useDailyLessonSession(onClose, completeDailyLesson);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const currentStageIndex = LESSON_STAGES.findIndex((s) => s.id === stage);
  const progressPercent =
    stage === "victory"
      ? 100
      : Math.max(10, ((currentStageIndex + 1) / LESSON_STAGES.length) * 100);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-xl"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        className="bg-slate-50 dark:bg-slate-950 w-full max-w-4xl h-[92vh] max-h-[860px] rounded-[32px] shadow-2xl flex flex-col overflow-hidden border border-slate-200/80 dark:border-slate-800/80 text-slate-900 dark:text-slate-100"
      >
        <DailyLessonHeader
          lesson={lesson}
          stage={stage}
          loading={loading}
          onSetStage={setStage}
          onClose={onClose}
          progressPercent={progressPercent}
          onRegenerateStory={handleRegenerateStory}
          isRegenerating={isRegenerating}
          isCompletedToday={dailyLessonCompletedToday}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10 flex flex-col items-center justify-start relative">
          {loading ? (
            <div className="m-auto flex flex-col items-center justify-center text-center space-y-4 py-20">
              <div className="relative">
                <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 border-2 border-indigo-500/30 flex items-center justify-center animate-pulse">
                  <Sparkles size={28} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="w-20 h-20 rounded-3xl border-2 border-indigo-500/20 border-t-indigo-600 animate-spin absolute -inset-2" />
              </div>
              <div>
                <p className="font-extrabold text-slate-900 dark:text-slate-100 text-lg">
                  Preparing Immersion Lesson
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                  Curating personalized phrases and grammar rules tailored to your learning pace.
                </p>
              </div>
            </div>
          ) : lesson ? (
            <div className="w-full max-w-3xl flex-1 flex flex-col">
              <AnimatePresence mode="wait">
                {stage === "hook" && (
                  <LessonHookStage
                    lesson={lesson}
                    onStartConcepts={() => setStage("concepts")}
                    onPlaySummary={() =>
                      speak(lesson.examples.map((e) => e.hanzi).join("， "))
                    }
                  />
                )}

                {stage === "concepts" && (
                  <LessonConceptsStage
                    lesson={lesson}
                    activeConceptIndex={activeConceptIndex}
                    setActiveConceptIndex={setActiveConceptIndex}
                    playingHanzi={playingHanzi}
                    speak={speak}
                    onGoToPractice={() => setStage("practice")}
                  />
                )}

                {stage === "practice" && (
                  <LessonPracticeStage
                    lesson={lesson}
                    practiceRevealed={practiceRevealed}
                    setPracticeRevealed={setPracticeRevealed}
                    practiceRatings={practiceRatings}
                    setPracticeRatings={setPracticeRatings}
                    toPinyinOnly={toPinyinOnly}
                    speak={speak}
                    onGoToQuiz={() => setStage("quiz")}
                  />
                )}

                {stage === "quiz" && (
                  <LessonQuizStage
                    lesson={lesson}
                    activeQuizQuestion={activeQuizQuestion}
                    setActiveQuizQuestion={setActiveQuizQuestion}
                    quizAnswers={quizAnswers}
                    isQuizSubmitted={isQuizSubmitted}
                    onSelectQuiz={handleSelectQuiz}
                    onSubmitQuiz={submitQuiz}
                  />
                )}

                {stage === "victory" && (
                  <LessonVictoryStage
                    lesson={lesson}
                    quizAnswers={quizAnswers}
                    quizScore={getQuizScore()}
                    saving={saving}
                    onFinishLesson={handleFinishLesson}
                  />
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center text-rose-500 py-12">
              <p className="font-semibold">Failed to load content.</p>
              <button
                onClick={onClose}
                className="mt-3 px-4 py-2 bg-slate-200 dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          )}
        </main>
      </motion.div>
    </motion.div>
  );
};
