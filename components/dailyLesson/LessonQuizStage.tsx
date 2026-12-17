import React from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, Check, CheckCheck } from "lucide-react";
import { LessonContent } from "./types";

interface LessonQuizStageProps {
  lesson: LessonContent;
  activeQuizQuestion: number;
  setActiveQuizQuestion: React.Dispatch<React.SetStateAction<number>>;
  quizAnswers: Record<number, string>;
  isQuizSubmitted: boolean;
  onSelectQuiz: (qIdx: number, option: string) => void;
  onSubmitQuiz: () => void;
}

export const LessonQuizStage: React.FC<LessonQuizStageProps> = ({
  lesson,
  activeQuizQuestion,
  setActiveQuizQuestion,
  quizAnswers,
  isQuizSubmitted,
  onSelectQuiz,
  onSubmitQuiz,
}) => {
  const currentQ = lesson.quiz[activeQuizQuestion];
  const selectedAnswer = quizAnswers[activeQuizQuestion];
  const totalAnswered = Object.keys(quizAnswers).length;
  const isAllAnswered = totalAnswered === lesson.quiz.length;
  const maxQuestionIndex = Math.max(0, lesson.quiz.length - 1);

  const handlePrevQuestion = () => {
    setActiveQuizQuestion((prev) => Math.max(0, prev - 1));
  };

  const handleNextQuestion = () => {
    setActiveQuizQuestion((prev) => Math.min(maxQuestionIndex, prev + 1));
  };

  return (
    <motion.div
      key="quiz"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35 }}
      className="flex-1 flex flex-col justify-between py-2 space-y-6"
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Mastery Quiz • Question {activeQuizQuestion + 1} of {lesson.quiz.length}
          </span>
          <span className="text-xs font-bold text-slate-400">
            {totalAnswered} of {lesson.quiz.length} Answered
          </span>
        </div>

        <div className="flex items-center gap-2 mb-6">
          {lesson.quiz.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveQuizQuestion(idx)}
              className={`flex-1 h-2 rounded-full transition-all ${
                activeQuizQuestion === idx
                  ? "bg-indigo-600 dark:bg-indigo-400"
                  : quizAnswers[idx]
                    ? "bg-emerald-500"
                    : "bg-slate-200 dark:bg-slate-800"
              }`}
              aria-label={`Go to question ${idx + 1}`}
            />
          ))}
        </div>

        {currentQ && (
          <motion.div
            key={activeQuizQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6"
          >
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-relaxed">
              {currentQ.question}
            </h3>

            <div className="grid gap-3">
              {currentQ.options.map((opt, oIdx) => {
                const isSelected = selectedAnswer === opt;
                return (
                  <button
                    key={oIdx}
                    onClick={() => onSelectQuiz(activeQuizQuestion, opt)}
                    disabled={isQuizSubmitted}
                    className={`p-4 rounded-2xl text-left font-semibold text-xs sm:text-sm transition-all flex items-center justify-between border ${
                      isSelected
                        ? "bg-indigo-50 dark:bg-indigo-950/70 border-indigo-600 text-indigo-900 dark:text-indigo-200 shadow-md ring-2 ring-indigo-500/20"
                        : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-300"
                    }`}
                  >
                    <span>{opt}</span>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                        <Check size={12} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          onClick={handlePrevQuestion}
          disabled={activeQuizQuestion === 0}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
            activeQuizQuestion === 0
              ? "opacity-30 cursor-not-allowed text-slate-400"
              : "bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
          }`}
        >
          <ChevronLeft size={16} /> Previous
        </button>

        {activeQuizQuestion < maxQuestionIndex ? (
          <button
            onClick={handleNextQuestion}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-indigo-500/20 transition-all"
          >
            Next Question <ChevronRight size={16} />
          </button>
        ) : (
          <button
            onClick={onSubmitQuiz}
            disabled={!isAllAnswered}
            className={`px-6 py-2.5 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg transition-all ${
              isAllAnswered
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/25 active:scale-95"
                : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            }`}
          >
            Complete Quiz <CheckCheck size={16} />
          </button>
        )}
      </div>
    </motion.div>
  );
};
