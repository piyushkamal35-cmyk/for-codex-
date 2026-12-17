import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Eye, EyeOff, Volume2, Check, ArrowRight } from "lucide-react";
import { LessonContent } from "./types";

type PracticeRating = "got_it" | "review";

interface RatingOption {
  value: PracticeRating;
  label: string;
  activeClassName: string;
  inactiveHoverClassName: string;
  showCheck?: boolean;
}

const RATING_OPTIONS: RatingOption[] = [
  {
    value: "got_it",
    label: "Got It",
    activeClassName: "bg-emerald-600 text-white",
    inactiveHoverClassName: "hover:bg-emerald-50 hover:text-emerald-600",
    showCheck: true,
  },
  {
    value: "review",
    label: "Need Review",
    activeClassName: "bg-amber-600 text-white",
    inactiveHoverClassName: "hover:bg-amber-50 hover:text-amber-600",
  },
];

interface LessonPracticeStageProps {
  lesson: LessonContent;
  practiceRevealed: Record<number, boolean>;
  setPracticeRevealed: React.Dispatch<React.SetStateAction<Record<number, boolean>>>;
  practiceRatings: Record<number, PracticeRating>;
  setPracticeRatings: React.Dispatch<React.SetStateAction<Record<number, PracticeRating>>>;
  toPinyinOnly: (text: string) => string;
  speak: (text: string) => void;
  onGoToQuiz: () => void;
}

export const LessonPracticeStage: React.FC<LessonPracticeStageProps> = ({
  lesson,
  practiceRevealed,
  setPracticeRevealed,
  practiceRatings,
  setPracticeRatings,
  toPinyinOnly,
  speak,
  onGoToQuiz,
}) => {
  const handleSetRating = (index: number, value: PracticeRating) => {
    setPracticeRatings((prev) => ({ ...prev, [index]: value }));
  };

  return (
    <motion.div
      key="practice"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35 }}
      className="space-y-4 py-2"
    >
      <div className="flex items-center justify-between mb-2">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Active Recall Gym
          </span>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Recall &amp; Formulate Sentences
          </h3>
        </div>
        <span className="text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full border border-amber-200 dark:border-amber-900/60">
          {lesson.exercise.length} Challenges
        </span>
      </div>

      <div className="space-y-4">
        {lesson.exercise.map((ex, i) => {
          const isRevealed = !!practiceRevealed[i];
          const rating = practiceRatings[i];

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="p-5 sm:p-6 bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 font-extrabold text-xs flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <p className="font-extrabold text-slate-900 dark:text-slate-100 text-sm sm:text-base leading-snug">
                    {ex.question}
                  </p>
                </div>

                <button
                  onClick={() =>
                    setPracticeRevealed((prev) => ({ ...prev, [i]: !prev[i] }))
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all flex items-center gap-1.5 shrink-0"
                >
                  {isRevealed ? <EyeOff size={13} /> : <Eye size={13} />}
                  {isRevealed ? "Hide" : "Reveal"}
                </button>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 pl-10">
                💡 <strong>Hint:</strong> {toPinyinOnly(ex.hint)}
              </p>

              <AnimatePresence>
                {isRevealed && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 pl-10 space-y-3">
                      <div className="p-3.5 bg-amber-50/70 dark:bg-amber-950/30 rounded-2xl border border-amber-200/80 dark:border-amber-900/40 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-400 block">
                            Model Solution (Pinyin)
                          </span>
                          <p className="text-base sm:text-lg font-mono font-black text-slate-900 dark:text-white">
                            {toPinyinOnly(ex.answer)}
                          </p>
                        </div>
                        <button
                          onClick={() => speak(ex.answer)}
                          className="p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 active:scale-95 transition-all"
                          title="Listen to pronunciation"
                        >
                          <Volume2 size={16} />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-400">
                          Did you recall it?
                        </span>
                        {RATING_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => handleSetRating(i, opt.value)}
                            className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                              rating === opt.value
                                ? opt.activeClassName
                                : `bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 ${opt.inactiveHoverClassName}`
                            }`}
                          >
                            {opt.showCheck && <Check size={12} />} {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <div className="pt-4 flex justify-end">
        <button
          onClick={onGoToQuiz}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition-all"
        >
          Start Mastery Quiz <ArrowRight size={15} />
        </button>
      </div>
    </motion.div>
  );
};
