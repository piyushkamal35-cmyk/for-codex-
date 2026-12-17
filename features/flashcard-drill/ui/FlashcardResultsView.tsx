import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Sparkles, RotateCcw } from 'lucide-react';
import { VocabularyWord } from '../../../types';

interface FlashcardResultsViewProps {
  deckLength: number;
  swipedMastered: VocabularyWord[];
  swipedUnmastered: VocabularyWord[];
  onReplayUnmastered: () => void;
  onPlayFullDeckAgain: () => void;
  onBack: () => void;
}

export const FlashcardResultsView: React.FC<FlashcardResultsViewProps> = ({
  deckLength,
  swipedMastered,
  swipedUnmastered,
  onReplayUnmastered,
  onPlayFullDeckAgain,
  onBack,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex-1 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-lg p-6 flex flex-col items-center justify-between text-center relative overflow-hidden"
    >
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-indigo-500/10 via-emerald-500/5 to-transparent pointer-events-none" />

      <div className="relative z-10 w-full flex flex-col items-center pt-4">
        <div className="w-16 h-16 bg-gradient-to-tr from-amber-400 to-amber-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20 mb-4 animate-bounce">
          <Trophy size={32} />
        </div>

        <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-1 font-display">
          Deck Complete! 🎉
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-sm">
          Great job reviewing your vocabulary! Here is your swipe mastery performance breakdown.
        </p>

        <div className="grid grid-cols-3 gap-3 w-full mb-6">
          <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 flex flex-col items-center">
            <span className="text-xs text-slate-400 font-semibold mb-1">Reviewed</span>
            <span className="text-xl font-black text-slate-700 dark:text-slate-200">{deckLength}</span>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/50 flex flex-col items-center">
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mb-1">Mastered 💚</span>
            <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">{swipedMastered.length}</span>
          </div>
          <div className="bg-rose-50 dark:bg-rose-950/40 p-3 rounded-2xl border border-rose-200/80 dark:border-rose-900/50 flex flex-col items-center">
            <span className="text-xs text-rose-600 dark:text-rose-400 font-semibold mb-1">Unmastered ❌</span>
            <span className="text-xl font-black text-rose-600 dark:text-rose-400">{swipedUnmastered.length}</span>
          </div>
        </div>

        <div className="w-full bg-gradient-to-r from-indigo-500/10 via-amber-500/10 to-indigo-500/10 border border-indigo-200 dark:border-indigo-800/50 p-3.5 rounded-2xl flex items-center justify-center gap-2 mb-6">
          <Sparkles size={18} className="text-amber-500" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            Earned <strong className="text-indigo-600 dark:text-indigo-400">+25 XP</strong> for finishing this swipe deck!
          </span>
        </div>
      </div>

      <div className="relative z-10 w-full space-y-3 pt-2">
        {swipedUnmastered.length > 0 && (
          <button
            onClick={onReplayUnmastered}
            className="w-full py-3.5 px-4 bg-rose-500 hover:bg-rose-600 active:bg-rose-700 text-white rounded-2xl font-bold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center gap-2"
          >
            <RotateCcw size={18} /> Replay Unmastered Only ({swipedUnmastered.length})
          </button>
        )}

        <button
          onClick={onPlayFullDeckAgain}
          className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-2xl font-bold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center gap-2"
        >
          <RotateCcw size={18} /> Play Full Deck Again
        </button>

        <button
          onClick={onBack}
          className="w-full py-3 px-4 bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-2xl font-semibold text-sm transition-all active:scale-98"
        >
          Return to Practice Arena
        </button>
      </div>
    </motion.div>
  );
};
