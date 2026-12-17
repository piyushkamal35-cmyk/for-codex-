import React from 'react';
import { RotateCcw, Trash2, CheckSquare, Clock } from 'lucide-react';
import { VocabularyWord } from '../../types';

interface TrashWordCardProps {
  word: VocabularyWord;
  isSelected: boolean;
  daysRemaining: number;
  onToggleSelect: (id: string) => void;
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
}

const CARD_ACTION_BTN_CLASS =
  'w-10 h-10 rounded-xl border flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-2xs hover:shadow-xs';

export const TrashWordCard: React.FC<TrashWordCardProps> = ({
  word,
  isSelected,
  daysRemaining,
  onToggleSelect,
  onRestore,
  onPermanentDelete,
}) => {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onToggleSelect(word.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleSelect(word.id);
        }
      }}
      className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer select-none flex items-center justify-between gap-3 group relative ${
        isSelected
          ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600 ring-2 ring-indigo-500/40 shadow-sm shadow-indigo-500/10'
          : 'bg-white dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800/90 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xs'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSelect(word.id);
          }}
          className="w-8 h-8 flex items-center justify-center shrink-0 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          aria-label={isSelected ? 'Deselect word' : 'Select word'}
        >
          {isSelected ? (
            <div className="w-5 h-5 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <CheckSquare size={15} />
            </div>
          ) : (
            <div className="w-5 h-5 rounded-lg border-2 border-slate-300 dark:border-slate-700 group-hover:border-indigo-400 transition-colors" />
          )}
        </button>

        <div
          className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center text-xl sm:text-2xl font-black transition-colors ${
            isSelected
              ? 'bg-indigo-100/80 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-200'
              : 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-900 dark:text-white'
          }`}
        >
          {word.hanzi}
        </div>

        <div className="min-w-0 flex-1 py-0.5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-0.5">
            <span className="text-xs sm:text-sm font-mono font-bold text-indigo-600 dark:text-indigo-400">
              {word.pinyin}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 truncate font-semibold">
            {word.english}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold flex items-center gap-1 shrink-0 ${
            daysRemaining <= 5
              ? 'bg-rose-100/90 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/60'
              : 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700/60'
          }`}
          title={`Will be automatically purged in ${daysRemaining} days`}
        >
          <Clock size={11} />
          <span>{daysRemaining}d</span>
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRestore(word.id);
          }}
          className={`${CARD_ACTION_BTN_CLASS} bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-800/60`}
          title="Restore word"
          aria-label="Restore word"
        >
          <RotateCcw size={16} />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPermanentDelete(word.id);
          }}
          className={`${CARD_ACTION_BTN_CLASS} bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 border-rose-200/80 dark:border-rose-800/60`}
          title="Delete permanently"
          aria-label="Delete permanently"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};
