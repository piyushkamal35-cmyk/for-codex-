import React from 'react';
import { X } from 'lucide-react';

interface PracticeHubNavProps {
  onBack: () => void;
  totalWords: number;
}

export const PracticeHubNav: React.FC<PracticeHubNavProps> = ({ onBack, totalWords }) => {
  return (
    <nav className="flex items-center justify-between py-3 mb-4 sticky top-0 z-30 backdrop-blur-md bg-slate-950/40 -mx-1 px-1 sm:mx-0 sm:px-0">
      <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/90 border border-slate-700/70 shadow-sm">
        <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" />
        <span className="font-medium text-xs text-slate-100">
          {totalWords} Words Ready
        </span>
      </div>

      <button
        onClick={onBack}
        type="button"
        aria-label="Close Practice Arena"
        title="Close"
        className="w-10 h-10 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/70 shadow-md flex items-center justify-center transition-all active:scale-95 cursor-pointer"
      >
        <X size={18} />
      </button>
    </nav>
  );
};
