import React, { useEffect } from "react";
import { X, Check, BookOpen, Flame } from "lucide-react";
import { DAILY_PRACTICE_GOAL } from "../constants";

interface StreakModalProps {
  onClose: () => void;
  streak: number;
  dailyLessonCompletedToday: boolean;
  practiceCount?: number;
  dailyPracticeGoal?: number;
  playedAllToday?: boolean;
}

export const StreakModal: React.FC<StreakModalProps> = ({
  onClose,
  streak,
  dailyLessonCompletedToday,
  practiceCount = 0,
  dailyPracticeGoal = DAILY_PRACTICE_GOAL,
  playedAllToday = false,
}) => {
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  const isCompleted =
    dailyLessonCompletedToday &&
    practiceCount >= dailyPracticeGoal &&
    playedAllToday;

  const isSunday = new Date().getDay() === 0;
  const goalItems = [
    {
      label: "Daily Lesson",
      isDone: dailyLessonCompletedToday,
      progressText: dailyLessonCompletedToday ? "1/1" : "0/1",
    },
    {
      label: "Practice Words",
      isDone: practiceCount >= dailyPracticeGoal,
      progressText: `${Math.min(practiceCount, dailyPracticeGoal)}/${dailyPracticeGoal}`,
    },
    {
      label: isSunday ? "Play All Words (Sunday Challenge 🌟)" : "Play All Words",
      isDone: playedAllToday,
      progressText: playedAllToday ? "1/1" : "0/1",
    },
  ];

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in overscroll-none"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-xl animate-slide-up border border-slate-200 dark:border-slate-700 overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-xl ${
                isCompleted ? "bg-orange-100 dark:bg-orange-900/30" : "bg-slate-100 dark:bg-slate-700"
              }`}
            >
              <Flame
                className={isCompleted ? "text-orange-500" : "text-slate-400"}
                size={24}
              />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white leading-tight">
                Daily Streak
              </h2>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {streak} {streak === 1 ? "day" : "days"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
          >
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Check
                className={isCompleted ? "text-emerald-500" : "text-slate-400"}
                size={18}
              />
              Today&apos;s Goal
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Complete all to extend streak
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {goalItems.map(({ label, isDone, progressText }) => (
              <div
                key={label}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      isDone
                        ? "bg-emerald-100 text-emerald-600"
                        : "bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                    }`}
                  >
                    <BookOpen size={18} />
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {label}
                  </span>
                </div>
                <span className={`text-sm font-bold ${isDone ? "text-emerald-500" : "text-slate-500"}`}>
                  {progressText}
                </span>
              </div>
            ))}
          </div>

          {isCompleted && (
            <div className="mt-6 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 p-4 rounded-xl flex items-center gap-3 font-medium">
              <Flame size={20} /> Streak Extended for Today!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
