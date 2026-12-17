import React from 'react';
import { motion } from 'motion/react';
import { X, Sparkles, CheckCircle2, Target, ChevronRight, Layers } from 'lucide-react';
import { FlashcardSetupViewProps, FlashcardFilterMode, FlashcardFilterOption } from '../types';
import { FLASHCARD_FILTER_OPTIONS } from '../helpers/flashcardFilterHelpers';

interface AccentStyle {
  icon: string;
  hoverBg: string;
  iconBox: string;
  badge: string;
}

const ACCENT_STYLES: Record<string, AccentStyle> = {
  emerald: {
    icon: 'text-emerald-400',
    hoverBg: 'bg-emerald-500',
    iconBox: 'bg-emerald-500/10 border-emerald-500/20',
    badge: 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60',
  },
  amber: {
    icon: 'text-amber-400',
    hoverBg: 'bg-amber-500',
    iconBox: 'bg-amber-500/10 border-amber-500/20',
    badge: 'bg-amber-950/70 text-amber-300 border-amber-800/60',
  },
  indigo: {
    icon: 'text-indigo-400',
    hoverBg: 'bg-indigo-500',
    iconBox: 'bg-indigo-500/10 border-indigo-500/20',
    badge: 'bg-indigo-950/70 text-indigo-300 border-indigo-800/60',
  },
};

export const FlashcardSetupView: React.FC<FlashcardSetupViewProps> = ({
  counts,
  onSelectOption,
  onBack,
}) => {
  const getCountForMode = (mode: FlashcardFilterMode): number => {
    switch (mode) {
      case 'mastered':
        return counts.mastered;
      case 'unmastered':
        return counts.unmastered;
      case 'all':
      default:
        return counts.all;
    }
  };

  const renderIcon = (name: FlashcardFilterOption['iconName'], iconColorClass: string) => {
    const iconClass = `w-6 h-6 ${iconColorClass}`;
    switch (name) {
      case 'check-circle':
        return <CheckCircle2 className={iconClass} />;
      case 'target':
        return <Target className={iconClass} />;
      case 'sparkles':
      default:
        return <Sparkles className={iconClass} />;
    }
  };

  return (
    <div className="w-full">
      <nav className="flex items-center justify-between py-3 mb-4 sticky top-0 z-30 backdrop-blur-md bg-slate-950/40 -mx-1 px-1 sm:mx-0 sm:px-0">
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/90 border border-slate-700/70 shadow-sm">
          <Layers size={13} className="text-indigo-400" />
          <span className="font-medium text-xs text-slate-100">
            {counts.all} Total Words
          </span>
        </div>

        <button
          onClick={onBack}
          type="button"
          aria-label="Back to Arena"
          title="Close"
          className="w-10 h-10 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/70 shadow-md flex items-center justify-center transition-all active:scale-95 cursor-pointer"
        >
          <X size={18} />
        </button>
      </nav>

      <div className="text-center mb-7">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-2.5">
          Step 1 of 2 · Choose Practice Set
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Select Flashcard Deck
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1.5 max-w-md mx-auto">
          Choose which vocabulary subset you want to review in this session.
        </p>
      </div>

      <div className="flex flex-col gap-3.5">
        {FLASHCARD_FILTER_OPTIONS.map((opt, idx) => {
          const count = getCountForMode(opt.id);
          const isDisabled = count === 0;
          const accent = ACCENT_STYLES[opt.accentColor] ?? ACCENT_STYLES.indigo;

          return (
            <motion.button
              key={opt.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.06 }}
              onClick={() => !isDisabled && onSelectOption(opt.id)}
              disabled={isDisabled}
              className={`group text-left relative overflow-hidden rounded-2xl border p-4 sm:p-5 transition-all ${
                isDisabled
                  ? 'bg-slate-900/40 border-slate-800/60 opacity-55 cursor-not-allowed'
                  : 'bg-slate-900/80 border-slate-700/70 hover:border-slate-500 hover:bg-slate-850 cursor-pointer shadow-lg hover:shadow-indigo-950/30 active:scale-[0.99]'
              }`}
            >
              {!isDisabled && (
                <div
                  className={`absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-10 transition-opacity ${accent.hoverBg}`}
                />
              )}

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className={`p-2.5 rounded-xl border ${accent.iconBox}`}>
                    {renderIcon(opt.iconName, accent.icon)}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base sm:text-lg font-bold text-white group-hover:text-indigo-200 transition-colors">
                        {opt.title}
                      </h2>
                    </div>
                    <p className="text-xs text-slate-300 font-medium mt-0.5">
                      {opt.subtitle}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-400 mt-1 line-clamp-2">
                      {opt.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0 pt-0.5">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                      isDisabled
                        ? 'bg-slate-800 text-slate-500 border-slate-700'
                        : accent.badge
                    }`}
                  >
                    {count} {count === 1 ? 'word' : 'words'}
                  </span>

                  {!isDisabled && (
                    <ChevronRight
                      size={18}
                      className="text-slate-500 group-hover:text-white group-hover:translate-x-0.5 transition-all mt-3"
                    />
                  )}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
