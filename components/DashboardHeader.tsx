import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen,
  Settings,
  Download,
  Trash2,
  User,
  LogOut,
  Flame,
  Shield,
  Check,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

const WEEKLY_XP_GOAL = 1000;

interface DashboardHeaderProps {
  userEmail: string | undefined;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  handleExportPDF: () => void;
  setIsTrashOpen: (open: boolean) => void;
  setIsProfileOpen: (open: boolean) => void;
  setIsShieldGuideOpen: (open: boolean) => void;
  logout: () => void;
  streak: number;
  shields: number;
  weeklyXP: number;
  practiceCount: number;
  dailyPracticeGoal: number;
  playedAllToday: boolean;
  dailyLessonCompletedToday: boolean;
  setIsStreakModalOpen: (open: boolean) => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  userEmail,
  isSettingsOpen,
  setIsSettingsOpen,
  handleExportPDF,
  setIsTrashOpen,
  setIsProfileOpen,
  setIsShieldGuideOpen,
  logout,
  streak,
  shields,
  weeklyXP,
  practiceCount,
  dailyPracticeGoal,
  playedAllToday,
  dailyLessonCompletedToday,
  setIsStreakModalOpen,
}) => {
  const { theme, toggleTheme } = useTheme();
  const isStreakExtended =
    dailyLessonCompletedToday &&
    practiceCount >= dailyPracticeGoal &&
    playedAllToday;

  const weeklyProgressPercent = Math.min(100, (weeklyXP / WEEKLY_XP_GOAL) * 100);

  const runAndCloseSettings = (action: () => void) => () => {
    action();
    setIsSettingsOpen(false);
  };

  return (
    <header className="mb-6 flex flex-col gap-5">
      <div className="flex justify-between items-center w-full">
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 dark:bg-indigo-600 p-3 rounded-xl shadow-lg border border-slate-700 dark:border-indigo-500/50 dark:shadow-indigo-900/40">
            <BookOpen className="text-white" size={28} strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-white tracking-tight leading-none font-display">
              Pinypal
            </h1>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400 truncate max-w-[150px] sm:max-w-xs block mt-1">
              {userEmail}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 relative">
          <button
            onClick={toggleTheme}
            className="btn-premium btn-secondary p-3"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? (
              <Sun size={22} className="text-amber-500" strokeWidth={1.5} />
            ) : (
              <Moon size={22} className="text-slate-600" strokeWidth={1.5} />
            )}
          </button>
          <button
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className={`btn-premium btn-secondary p-3 transition-transform duration-300 relative z-50 ${
              isSettingsOpen
                ? "rotate-45 bg-indigo-50 dark:bg-indigo-950/80 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
                : ""
            }`}
            aria-label="Settings"
          >
            <Settings
              size={22}
              className={
                isSettingsOpen
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-slate-600 dark:text-slate-300"
              }
              strokeWidth={1.5}
            />
          </button>

          <AnimatePresence>
            {isSettingsOpen && (
              <>
                <motion.div
                  key="settings-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="fixed inset-0 z-45 bg-slate-900/20 dark:bg-black/40 backdrop-blur-sm"
                  onClick={() => setIsSettingsOpen(false)}
                />
                <motion.div
                  key="settings-dropdown"
                  initial={{ opacity: 0, scale: 0.92, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: -10 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 top-full mt-2 w-60 max-w-[calc(100vw-2rem)] bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xl dark:shadow-slate-950/80 rounded-2xl p-1.5 z-50 text-slate-800 dark:text-slate-100 divide-y divide-slate-100 dark:divide-slate-800"
                >
                  <div className="py-1">
                    <div className="px-3 py-1 text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      Account
                    </div>
                    <button
                      onClick={runAndCloseSettings(() => setIsProfileOpen(true))}
                      className="w-full text-left px-3 py-2.5 rounded-xl font-medium text-sm text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-3 transition-all cursor-pointer group"
                    >
                      <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/50 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
                        <User size={16} strokeWidth={2} />
                      </div>
                      <span className="font-bold">Profile</span>
                    </button>
                  </div>

                  <div className="py-1">
                    <div className="px-3 py-1 text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      Data & App
                    </div>
                    <button
                      onClick={runAndCloseSettings(handleExportPDF)}
                      className="w-full text-left px-3 py-2.5 rounded-xl font-medium text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 flex items-center gap-3 transition-all cursor-pointer group"
                    >
                      <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-700 transition-colors">
                        <Download size={16} strokeWidth={2} />
                      </div>
                      <span className="font-bold">Export PDF</span>
                    </button>
                    <button
                      onClick={runAndCloseSettings(() => setIsTrashOpen(true))}
                      className="w-full text-left px-3 py-2.5 rounded-xl font-medium text-sm text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-3 transition-all cursor-pointer group"
                    >
                      <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-rose-100 dark:group-hover:bg-rose-900/50 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                        <Trash2 size={16} strokeWidth={2} />
                      </div>
                      <span className="font-bold">Trash Bin</span>
                    </button>
                    <button
                      onClick={runAndCloseSettings(() => setIsShieldGuideOpen(true))}
                      className="w-full text-left px-3 py-2.5 rounded-xl font-medium text-sm text-slate-700 dark:text-slate-200 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 hover:text-cyan-600 dark:hover:text-cyan-400 flex items-center gap-3 transition-all cursor-pointer group"
                    >
                      <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-cyan-100 dark:group-hover:bg-cyan-900/50 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                        <Shield size={16} strokeWidth={2} />
                      </div>
                      <span className="font-bold">Shield Guide</span>
                    </button>
                  </div>

                  <div className="pt-1">
                    <button
                      onClick={runAndCloseSettings(logout)}
                      className="w-full text-left px-3 py-2.5 rounded-xl font-medium text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 flex items-center gap-3 transition-all cursor-pointer group"
                    >
                      <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 group-hover:bg-rose-100 dark:group-hover:bg-rose-900/70 transition-colors">
                        <LogOut size={16} strokeWidth={2} />
                      </div>
                      <span className="font-extrabold">Logout</span>
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 scrollbar-hide">
        <button
          onClick={() => setIsStreakModalOpen(true)}
          className={`btn-premium px-4 py-2.5 shadow-sm border ${
            isStreakExtended
              ? "bg-gradient-to-br from-amber-50 to-orange-50 text-amber-900 border-orange-200/50 dark:from-amber-950/60 dark:to-orange-950/40 dark:text-amber-100 dark:border-amber-700/80"
              : "bg-white/90 text-slate-700 border-slate-200/60 dark:bg-slate-800/90 dark:border-slate-700 dark:text-slate-100 backdrop-blur-md"
          }`}
        >
          <div className="flex items-center gap-2">
            <Flame
              size={18}
              className={
                streak > 0 || isStreakExtended
                  ? "text-orange-500 dark:text-orange-400"
                  : "text-slate-400"
              }
              strokeWidth={1.5}
            />
            <span className="font-bold pr-1 text-base">{streak}</span>
          </div>
          {isStreakExtended && (
            <div className="absolute -top-1.5 -right-1.5 bg-emerald-500 rounded-full p-0.5 border-2 border-white dark:border-slate-900 animate-scale-in">
              <Check size={10} className="text-white" strokeWidth={3} />
            </div>
          )}
        </button>

        <button
          onClick={() => setIsShieldGuideOpen(true)}
          title="Click to view Shield Points Guide"
          className="btn-premium flex items-center justify-center gap-2 bg-white/90 text-slate-700 dark:text-slate-100 px-4 py-2.5 rounded-xl border border-slate-200/60 dark:bg-slate-800/90 dark:border-slate-700 whitespace-nowrap text-base backdrop-blur-md shadow-sm hover:border-cyan-400 dark:hover:border-cyan-500 transition-all cursor-pointer"
        >
          <Shield
            size={18}
            className={shields > 0 ? "text-cyan-500 dark:text-cyan-400" : "text-slate-400"}
            strokeWidth={1.5}
          />
          <span className="font-bold">{shields}</span>
        </button>

        <div className="flex-1 min-w-[150px] flex flex-col justify-center gap-2 bg-white/90 px-5 py-2.5 rounded-xl border border-slate-200/60 dark:bg-slate-800/90 dark:border-slate-700 backdrop-blur-md shadow-sm">
          <div className="flex justify-between items-center w-full">
            <span className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
              Experience
            </span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {weeklyXP}{" "}
              <span className="text-slate-400 dark:text-slate-400 font-medium">
                / {WEEKLY_XP_GOAL}
              </span>
            </span>
          </div>
          <div className="h-2 w-full bg-slate-100 dark:bg-slate-900/80 rounded-full overflow-hidden shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 dark:from-indigo-500 dark:to-cyan-400 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${weeklyProgressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </header>
  );
};
