import React from "react";
import { motion } from "motion/react";
import { Flame, TrendingUp, Check, X, Loader2 } from "lucide-react";
import { LessonContent } from "./types";

interface LessonVictoryStageProps {
  lesson: LessonContent;
  quizAnswers: Record<number, string>;
  quizScore: number;
  saving: boolean;
  onFinishLesson: () => void;
}

export const LessonVictoryStage: React.FC<LessonVictoryStageProps> = ({
  lesson,
  quizAnswers,
  quizScore,
  saving,
  onFinishLesson,
}) => {
  const isPerfect = quizScore === lesson.quiz.length;

  return (
    <motion.div
      key="victory"
      initial={{ scale: 0.94, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4, type: "spring" }}
      className="space-y-6 my-auto py-2"
    >
      <div className="p-8 sm:p-10 rounded-[32px] bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 text-white text-center shadow-2xl relative overflow-hidden border border-emerald-400/30">
        <div className="w-16 h-16 rounded-3xl bg-white/20 backdrop-blur-md mx-auto flex items-center justify-center mb-4 shadow-inner border border-white/20">
          <Flame size={32} className="text-amber-300 animate-bounce" />
        </div>

        <span className="text-xs font-black uppercase tracking-widest bg-white/20 px-3.5 py-1 rounded-full border border-white/20 inline-block mb-2">
          Daily Milestone Reached
        </span>

        <h2 className="text-3xl sm:text-4xl font-black text-white mb-2">
          {isPerfect ? "Perfect Mastery! 🏆" : "Lesson Completed! 🎉"}
        </h2>

        <p className="text-emerald-100 text-sm sm:text-base max-w-md mx-auto mb-6">
          You scored <strong>{quizScore} / {lesson.quiz.length}</strong> on the validation quiz and extended your Chinese learning streak!
        </p>

        <div className="flex justify-center items-center gap-6 pt-4 border-t border-white/10 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-white">
            <TrendingUp size={15} className="text-amber-300" /> +25 Vocabulary XP
          </div>
          <div className="flex items-center gap-1.5 font-bold text-white">
            <Flame size={15} className="text-amber-300" /> Streak Upgraded
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6 bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
        <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2">
          Detailed Quiz Scorecard
        </h4>

        {lesson.quiz.map((q, idx) => {
          const isCorrect = quizAnswers[idx] === q.correctAnswer;
          return (
            <div
              key={idx}
              className={`p-3.5 rounded-2xl border text-xs sm:text-sm flex items-start gap-3 ${
                isCorrect
                  ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-200"
                  : "bg-rose-50/60 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50 text-rose-900 dark:text-rose-200"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  isCorrect ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                }`}
              >
                {isCorrect ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 dark:text-white">{q.question}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Your choice: <strong>{quizAnswers[idx]}</strong>
                  {!isCorrect && (
                    <span className="block text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                      Correct: {q.correctAnswer}
                    </span>
                  )}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={onFinishLesson}
        disabled={saving}
        className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-extrabold rounded-2xl shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-2.5 text-base cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {saving ? (
          <Loader2 className="animate-spin" size={20} />
        ) : (
          <Flame size={20} className="text-amber-300 fill-amber-300" />
        )}
        Claim Daily Reward &amp; Extend Streak 🔥
      </button>
    </motion.div>
  );
};
