import React from "react";
import { motion } from "motion/react";
import { X, Zap, Sparkles, BookOpen, Lightbulb, Award, LucideIcon } from "lucide-react";
import { LessonContent, Stage } from "./types";
import { DailyStoryBadge, StoryRegenerateButton } from "../../features/daily-story";

interface StageTabItem {
  id: Stage;
  label: string;
  icon: LucideIcon;
}

const STAGES_LIST: StageTabItem[] = [
  { id: "hook", label: "Overview", icon: Sparkles },
  { id: "concepts", label: "Core Cards", icon: BookOpen },
  { id: "practice", label: "Recall Gym", icon: Lightbulb },
  { id: "quiz", label: "Mastery Quiz", icon: Award },
];

interface DailyLessonHeaderProps {
  lesson: LessonContent | null;
  stage: Stage;
  loading: boolean;
  onSetStage: (stage: Stage) => void;
  onClose: () => void;
  progressPercent: number;
  onRegenerateStory?: () => void;
  isRegenerating?: boolean;
  isCompletedToday?: boolean;
}

export const DailyLessonHeader: React.FC<DailyLessonHeaderProps> = ({
  lesson,
  stage,
  loading,
  onSetStage,
  onClose,
  progressPercent,
  onRegenerateStory,
  isRegenerating = false,
  isCompletedToday = false,
}) => {
  const activeStageIndex = STAGES_LIST.findIndex((item) => item.id === stage);

  return (
    <>
      <header className="px-6 py-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Zap size={20} className="fill-white" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Daily Studio
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-semibold border border-indigo-200/60 dark:border-indigo-800/60">
                {lesson?.focus || "Mandarin Mastery"}
              </span>
            </div>

            {onRegenerateStory && (
              <StoryRegenerateButton
                onRegenerate={onRegenerateStory}
                isRegenerating={isRegenerating}
                isCompletedToday={isCompletedToday}
              />
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-200 dark:border-slate-700/60">
            {STAGES_LIST.map((s, idx) => {
              const Icon = s.icon;
              const isActive = stage === s.id;
              const isPast = activeStageIndex > idx || stage === "victory";

              return (
                <button
                  key={s.id}
                  onClick={() => onSetStage(s.id)}
                  disabled={loading || !lesson}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    isActive
                      ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                      : isPast
                        ? "text-emerald-600 dark:text-emerald-400 hover:bg-white/50 dark:hover:bg-slate-700/50"
                        : "text-slate-400 dark:text-slate-500 hover:text-slate-600"
                  }`}
                >
                  <Icon
                    size={13}
                    className={
                      isActive
                        ? "text-indigo-600 dark:text-indigo-400"
                        : isPast
                          ? "text-emerald-500"
                          : ""
                    }
                  />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={onClose}
            id="close-daily-lesson-studio"
            className="w-10 h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-all flex items-center justify-center active:scale-95 border border-slate-200 dark:border-slate-700"
            aria-label="Close studio"
          >
            <X size={18} />
          </button>
        </div>
      </header>

      <div className="w-full bg-slate-200 dark:bg-slate-800 h-1">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"
          initial={false}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>

      {lesson && (
        <div className="w-full px-4 sm:px-6 py-2 bg-slate-100/60 dark:bg-slate-900/50 border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-end">
          <DailyStoryBadge story={lesson} />
        </div>
      )}
    </>
  );
};
