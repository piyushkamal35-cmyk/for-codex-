import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lightbulb, Loader2, PenTool } from 'lucide-react';

type FlashcardTab = 'details' | 'writing';

interface FlashcardHeroProps {
  english: string;
  hanzi: string;
  pinyin: string;
  activeTab: FlashcardTab;
  setActiveTab: (tab: FlashcardTab) => void;
  tip: string;
  showTip: boolean;
  isFetchingTip: boolean;
  onToggleTip: () => void;
}

const getTabButtonClassName = (isActive: boolean) =>
  `flex-1 py-2 text-sm font-semibold rounded-xl transition-all ${
    isActive
      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
  }`;

export const FlashcardHero: React.FC<FlashcardHeroProps> = ({
  english,
  hanzi,
  pinyin,
  activeTab,
  setActiveTab,
  tip,
  showTip,
  isFetchingTip,
  onToggleTip,
}) => {
  return (
    <>
      <div className="flex flex-col items-center text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-xs">
            {english}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleTip();
            }}
            aria-label={showTip ? 'Hide memorization tip' : 'Show memorization tip'}
            aria-expanded={showTip}
            title="Memorization Tip"
            className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all active:scale-95 cursor-pointer shadow-xs ${
              showTip
                ? 'bg-amber-100 dark:bg-amber-900/70 border-amber-300 dark:border-amber-600 text-amber-600 dark:text-amber-300 ring-2 ring-amber-400/30'
                : 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/60 border-amber-200/90 dark:border-amber-800/70 text-amber-500 dark:text-amber-400'
            }`}
          >
            <Lightbulb size={15} className={showTip ? 'fill-amber-400/40' : ''} />
          </button>
        </div>

        <h1 className="text-6xl sm:text-7xl font-bold text-slate-900 dark:text-slate-50 font-display tracking-tight text-zh mb-2 select-text">
          {hanzi}
        </h1>

        <p className="text-2xl sm:text-3xl font-bold text-indigo-600 dark:text-indigo-400 font-sans tracking-wide">
          {pinyin}
        </p>

        <AnimatePresence initial={false}>
          {showTip && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="w-full mt-4 px-4 py-3 rounded-2xl bg-amber-50/85 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-left shadow-xs flex items-start gap-2.5"
            >
              <span className="text-base leading-snug shrink-0 select-none" aria-hidden="true">
                💡
              </span>
              {isFetchingTip && !tip ? (
                <div className="flex items-center gap-2 text-xs sm:text-sm text-amber-700 dark:text-amber-300 font-medium py-0.5">
                  <Loader2 size={14} className="animate-spin" />
                  <span>Generating tip...</span>
                </div>
              ) : (
                <p className="text-xs sm:text-sm italic text-slate-700 dark:text-slate-200 leading-relaxed">
                  {tip || 'Practice the tone contours aloud to lock this word into memory.'}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl w-full max-w-xs mx-auto shrink-0 border border-slate-200/60 dark:border-slate-700/60">
        <button
          onClick={() => setActiveTab('details')}
          className={getTabButtonClassName(activeTab === 'details')}
        >
          Details &amp; Audio
        </button>
        <button
          onClick={() => setActiveTab('writing')}
          className={`${getTabButtonClassName(activeTab === 'writing')} flex items-center justify-center gap-1.5`}
        >
          <PenTool size={14} />
          <span>Writing</span>
        </button>
      </div>
    </>
  );
};
