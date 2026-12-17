import React from 'react';
import { motion } from 'motion/react';
import { Zap, BookmarkCheck, Target, Layers, BookOpen, LucideIcon } from 'lucide-react';
import { QuestionCountMode } from './types';
import { MatchSessionData } from '../../hooks/useMatchGameSession';

interface MatchSetupViewProps {
  isLoadingSession: boolean;
  savedSession: MatchSessionData | null;
  resumeSavedGame: () => void;
  unmasteredCount: number;
  totalWordsCount: number;
  startNewGame: (mode?: QuestionCountMode) => void;
  mode?: 'hanzi-english' | 'pinyin-english';
}

interface LaunchOptionConfig {
  id: QuestionCountMode;
  label: string;
  subtitle: (effectiveUnmastered: number, totalWordsCount: number) => string;
  icon: LucideIcon;
  buttonClass: string;
  iconBoxClass: string;
  labelHoverClass: string;
}

const LAUNCH_OPTIONS: LaunchOptionConfig[] = [
  {
    id: 'unmastered',
    label: 'All Unmastered',
    subtitle: (effectiveUnmastered) => `${effectiveUnmastered} Words`,
    icon: Target,
    buttonClass: 'hover:bg-indigo-50/60 dark:hover:bg-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50',
    iconBoxClass: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400',
    labelHoverClass: 'group-hover:text-indigo-600 dark:group-hover:text-indigo-400',
  },
  {
    id: '5',
    label: '5 Questions',
    subtitle: () => 'Quick Warmup',
    icon: Zap,
    buttonClass: 'hover:bg-amber-50/60 dark:hover:bg-slate-800 hover:border-amber-400 dark:hover:border-amber-500/50',
    iconBoxClass: 'bg-amber-50 dark:bg-amber-950/60 text-amber-500',
    labelHoverClass: 'group-hover:text-amber-500',
  },
  {
    id: '10',
    label: '10 Questions',
    subtitle: () => 'Standard Drill',
    icon: Layers,
    buttonClass: 'hover:bg-emerald-50/60 dark:hover:bg-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/50',
    iconBoxClass: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500',
    labelHoverClass: 'group-hover:text-emerald-500',
  },
  {
    id: 'all',
    label: 'Full Deck',
    subtitle: (_, totalWordsCount) => `${totalWordsCount} Words`,
    icon: BookOpen,
    buttonClass: 'hover:bg-cyan-50/60 dark:hover:bg-slate-800 hover:border-cyan-400 dark:hover:border-cyan-500/50',
    iconBoxClass: 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-500',
    labelHoverClass: 'group-hover:text-cyan-500',
  },
];

export const MatchSetupView: React.FC<MatchSetupViewProps> = ({
  isLoadingSession,
  savedSession,
  resumeSavedGame,
  unmasteredCount,
  totalWordsCount,
  startNewGame,
  mode = 'pinyin-english',
}) => {
  const effectiveUnmastered = unmasteredCount > 0 ? unmasteredCount : totalWordsCount;

  return (
    <motion.div
      key="setup"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="text-center py-7 px-5 sm:px-7 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-xl max-w-lg mx-auto w-full my-auto"
    >
      <div className="w-13 h-13 mx-auto mb-3.5 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
        <Zap size={24} />
      </div>

      <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-6 tracking-tight">
        {mode === 'hanzi-english' ? 'Hanzi Audio Match' : 'Pinyin Audio Match'}
      </h2>

      {!isLoadingSession && savedSession && (
        <div className="mb-6 p-3.5 bg-indigo-50/80 dark:bg-indigo-950/40 rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 text-left flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 text-white rounded-xl shrink-0">
              <BookmarkCheck size={18} />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Unfinished Session
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                Question {savedSession.currentIndex + 1} of {savedSession.questions.length}
              </p>
            </div>
          </div>
          <button
            onClick={resumeSavedGame}
            type="button"
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
          >
            Resume
          </button>
        </div>
      )}

      <div className="text-left">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 text-center">
          Tap to Start Instantly
        </span>

        <div className="grid grid-cols-2 gap-3">
          {LAUNCH_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.id}
                onClick={() => startNewGame(option.id)}
                type="button"
                className={`group p-4 rounded-2xl border bg-white dark:bg-slate-800/80 border-slate-200/80 dark:border-white/[0.08] shadow-xs hover:shadow-md transition-all active:scale-[0.97] cursor-pointer flex flex-col items-center justify-center gap-1.5 text-center ${option.buttonClass}`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform ${option.iconBoxClass}`}>
                  <Icon size={16} />
                </div>
                <span className={`text-xs sm:text-sm font-bold text-slate-900 dark:text-white transition-colors ${option.labelHoverClass}`}>
                  {option.label}
                </span>
                <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                  {option.subtitle(effectiveUnmastered, totalWordsCount)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
