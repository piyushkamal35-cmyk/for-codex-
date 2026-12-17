import React from "react";
import { Sparkles, Plus, Volume2, PenTool, Flame, LucideIcon } from "lucide-react";
import { STARTER_SUGGESTIONS } from "../../data/starterSuggestions";

interface FeatureHighlight {
  label: string;
  Icon: LucideIcon;
  iconClassName: string;
}

const FEATURE_HIGHLIGHTS: FeatureHighlight[] = [
  { label: "Native Audio & Pinyin", Icon: Volume2, iconClassName: "text-cyan-500" },
  { label: "Stroke Animations", Icon: PenTool, iconClassName: "text-purple-500" },
  { label: "Streaks & Shields", Icon: Flame, iconClassName: "text-amber-500" },
];

interface EmptyVocabularyViewProps {
  isDeckEmpty: boolean;
  onAddPredefinedWord: (word: (typeof STARTER_SUGGESTIONS)[number]) => void;
  onClearSearch: () => void;
}

export const EmptyVocabularyView: React.FC<EmptyVocabularyViewProps> = ({
  isDeckEmpty,
  onAddPredefinedWord,
  onClearSearch,
}) => {
  if (!isDeckEmpty) {
    return (
      <div className="col-span-full py-16 text-center text-slate-400 bg-white/50 dark:bg-slate-800/60 backdrop-blur-sm rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 animate-scale-in">
        <p className="text-base font-semibold text-slate-600 dark:text-slate-300 mb-1">
          No vocabulary matches your search or filter
        </p>
        <button
          onClick={onClearSearch}
          className="mt-2 text-sm text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 font-semibold underline cursor-pointer"
        >
          Clear search &amp; filters
        </button>
      </div>
    );
  }

  return (
    <div className="col-span-full py-12 px-6 sm:px-12 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl animate-fade-in text-center">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/20">
            <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[14px] flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-indigo-500 dark:text-indigo-400 animate-pulse" />
            </div>
          </div>
        </div>

        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60 mb-3">
            <Sparkles size={12} /> Ready for Your First Word
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight font-display">
            Start Your Mandarin Journey
          </h2>
          <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
            Type any English or Chinese word in the search box above, or tap any starter card below
            to unlock stroke order animations, native audio, pinyin, and smart SRS flashcards.
          </p>
        </div>

        <div className="pt-2">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3 text-center">
            Tap to add essential starter words:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
            {STARTER_SUGGESTIONS.map((starter) => (
              <button
                key={starter.hanzi}
                onClick={() => onAddPredefinedWord(starter)}
                className="group relative flex flex-col items-center justify-center p-3.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/70 dark:bg-slate-800/80 dark:hover:bg-indigo-950/40 border border-slate-200/80 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-200 active:scale-95 shadow-sm hover:shadow text-center cursor-pointer"
              >
                <div className="text-xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {starter.hanzi}
                </div>
                <div className="text-xs font-medium text-indigo-500 dark:text-indigo-400 font-mono mt-0.5">
                  {starter.pinyin}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                  {starter.english}
                </div>
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-500 dark:text-indigo-400">
                  <Plus size={14} strokeWidth={3} />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {FEATURE_HIGHLIGHTS.map(({ label, Icon, iconClassName }) => (
            <span key={label} className="flex items-center gap-1.5">
              <Icon size={15} className={iconClassName} /> {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
