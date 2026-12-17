import React from "react";
import { motion } from "motion/react";
import { Sparkles, ArrowRight, Headphones } from "lucide-react";
import { LessonContent } from "./types";

interface LessonHookStageProps {
  lesson: LessonContent;
  onStartConcepts: () => void;
  onPlaySummary: () => void;
}

export const LessonHookStage: React.FC<LessonHookStageProps> = ({
  lesson,
  onStartConcepts,
  onPlaySummary,
}) => {
  const statCards = [
    {
      count: lesson.examples.length,
      title: "Core Phrases",
      subtitle: "Audio & Pinyin breakdowns",
      badgeClassName: "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400",
    },
    {
      count: lesson.exercise.length,
      title: "Active Recall",
      subtitle: "Prompt & hint challenges",
      badgeClassName: "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400",
    },
    {
      count: lesson.quiz.length,
      title: "Mastery Check",
      subtitle: "Verification quiz for streak",
      badgeClassName: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <motion.div
      key="hook"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35 }}
      className="space-y-6 my-auto py-4"
    >
      <div className="p-7 sm:p-10 rounded-[28px] bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 text-white shadow-2xl relative overflow-hidden border border-indigo-500/30">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="flex items-center gap-2 mb-4">
          <span className="px-3.5 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider text-indigo-300 border border-white/10 flex items-center gap-1.5">
            <Sparkles size={13} className="text-amber-400" /> {lesson.focus}
          </span>
          <span className="text-xs text-slate-400">~10 min daily focus</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white mb-4 leading-tight">
          {lesson.title}
        </h2>

        <p className="text-slate-200 text-sm sm:text-base leading-relaxed font-normal mb-8 max-w-2xl">
          {lesson.introduction}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-white/10">
          <button
            onClick={onStartConcepts}
            className="px-6 py-3.5 bg-indigo-500 hover:bg-indigo-600 active:scale-95 text-white font-bold rounded-2xl text-sm flex items-center gap-2 shadow-lg shadow-indigo-500/30 transition-all"
          >
            Start Key Concepts <ArrowRight size={16} />
          </button>
          <button
            onClick={onPlaySummary}
            className="px-4 py-3.5 bg-white/10 hover:bg-white/20 active:scale-95 text-white font-semibold rounded-2xl text-xs flex items-center gap-2 transition-all border border-white/10"
          >
            <Headphones size={15} /> Listen to Audio Summary
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {statCards.map(({ count, title, subtitle, badgeClassName }) => (
          <div
            key={title}
            className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3.5"
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${badgeClassName}`}
            >
              {count}
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">{title}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
