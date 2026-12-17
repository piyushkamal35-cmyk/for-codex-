import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Award, RotateCcw } from 'lucide-react';

interface MatchVictoryViewProps {
  elapsedTime: number;
  totalWordsAnswered: number;
  startNewGame: () => void;
  onBack: () => void;
}

export const MatchVictoryView: React.FC<MatchVictoryViewProps> = ({
  elapsedTime,
  totalWordsAnswered,
  startNewGame,
  onBack,
}) => {
  return (
    <motion.div
      key="completed"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="text-center py-10 px-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xl max-w-lg mx-auto my-auto w-full"
    >
      <div className="w-20 h-20 mx-auto mb-6 bg-emerald-100 dark:bg-emerald-950 rounded-3xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-lg">
        <CheckCircle2 size={42} className="animate-bounce" />
      </div>

      <h2 className="text-3xl font-black text-slate-800 dark:text-white mb-2 tracking-tight">
        Session Completed! 🎉
      </h2>
      <p className="text-emerald-600 dark:text-emerald-400 font-bold mb-6 text-sm flex items-center justify-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 py-2 px-4 rounded-full w-fit mx-auto border border-emerald-200 dark:border-emerald-900">
        <Award size={16} /> Earned +20 XP Rewards!
      </p>

      <div className="grid grid-cols-2 gap-3 mb-8 bg-slate-50 dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 font-mono text-center">
        <div className="flex flex-col border-r border-slate-200 dark:border-slate-800 pr-2">
          <span className="text-xs font-semibold uppercase text-slate-400 mb-1">Time Elapsed</span>
          <span className="font-bold text-xl text-slate-800 dark:text-white">{elapsedTime}s</span>
        </div>
        <div className="flex flex-col pl-2">
          <span className="text-xs font-semibold uppercase text-slate-400 mb-1">Total Answered</span>
          <span className="font-bold text-xl text-slate-800 dark:text-white">{totalWordsAnswered} Words</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          type="button"
          onClick={startNewGame}
          className="px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-2xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw size={18} /> Practice Again
        </button>
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-white font-bold rounded-2xl transition-all active:scale-95 cursor-pointer"
        >
          Back to Activities
        </button>
      </div>
    </motion.div>
  );
};
