import React from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';

interface VocabBotSuggestionsProps {
  suggestions: string[];
  loading: boolean;
  isRefreshing: boolean;
  onSelectSuggestion: (sug: string) => void;
  onRefresh: () => void;
}

export const VocabBotSuggestions: React.FC<VocabBotSuggestionsProps> = ({
  suggestions,
  loading,
  isRefreshing,
  onSelectSuggestion,
  onRefresh,
}) => {
  return (
    <div className="relative px-3 sm:px-4 py-2 bg-slate-50/80 dark:bg-slate-950/40 border-t border-slate-100 dark:border-slate-800/80 flex items-center shrink-0">
      <Sparkles size={13} className="text-indigo-500 shrink-0 ml-1 mr-1.5" />

      <div className="flex-1 flex items-center gap-1.5 overflow-x-auto scrollbar-hide py-0.5 pr-2">
        {suggestions.map((sug) => (
          <button
            key={sug}
            type="button"
            onClick={() => onSelectSuggestion(sug)}
            disabled={loading}
            className="text-[11px] whitespace-nowrap px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-200/80 dark:border-slate-700 shadow-2xs hover:border-indigo-300 dark:hover:border-indigo-600 transition-all cursor-pointer disabled:opacity-50 active:scale-95"
          >
            {sug}
          </button>
        ))}
      </div>

      <div className="flex items-center pl-1 shrink-0">
        <button
          type="button"
          onClick={onRefresh}
          title="Refresh suggestions"
          aria-label="Refresh new word suggestions"
          className="flex items-center justify-center w-7 h-7 rounded-full bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/70 border border-slate-200/90 dark:border-slate-700 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 shadow-2xs transition-all active:scale-90 cursor-pointer"
        >
          <RotateCcw
            size={13}
            className={`transition-transform duration-300 ${isRefreshing ? 'rotate-180' : ''}`}
          />
        </button>
      </div>
    </div>
  );
};
