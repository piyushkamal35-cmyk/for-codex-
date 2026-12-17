import React from 'react';
import { BookOpen, ArrowRight } from 'lucide-react';

interface PracticeEmptyStateProps {
  onBackToDashboard: () => void;
}

export const PracticeEmptyState: React.FC<PracticeEmptyStateProps> = ({ onBackToDashboard }) => {
  return (
    <div className="py-16 px-6 text-center bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm">
      <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-tr from-indigo-500 to-purple-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
        <BookOpen size={26} />
      </div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
        No Vocabulary Words Yet
      </h3>
      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">
        Add some Chinese words to your deck from the dashboard to unlock practice quizzes, swipe drills, and speed matches.
      </p>
      <button
        type="button"
        onClick={onBackToDashboard}
        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl text-white bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-all shadow-xs cursor-pointer active:scale-95"
      >
        <span>Go to Dashboard</span>
        <ArrowRight size={14} />
      </button>
    </div>
  );
};
