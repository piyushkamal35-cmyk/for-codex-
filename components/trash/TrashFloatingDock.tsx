import React from 'react';
import { RotateCcw, Trash2, CheckSquare, Square } from 'lucide-react';

interface TrashFloatingDockProps {
  selectedCount: number;
  isAllSelected: boolean;
  onToggleSelectAll: () => void;
  onRestoreSelected: () => void;
  onDeleteSelected: () => void;
}

const DISABLED_ACTION_CLASS =
  'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 border border-slate-200/50 dark:border-slate-800/80 cursor-not-allowed opacity-60';

export const TrashFloatingDock: React.FC<TrashFloatingDockProps> = ({
  selectedCount,
  isAllSelected,
  onToggleSelectAll,
  onRestoreSelected,
  onDeleteSelected,
}) => {
  const isSomeSelected = selectedCount > 0;

  const renderSelectionIcon = () => {
    if (isAllSelected) {
      return <CheckSquare size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0" />;
    }
    if (isSomeSelected) {
      return (
        <div className="w-4 h-4 rounded bg-indigo-600 text-white flex items-center justify-center text-[10px] font-black shrink-0">
          ✓
        </div>
      );
    }
    return <Square size={16} className="text-slate-400 shrink-0" />;
  };

  return (
    <div className="p-3 sm:p-4 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl flex items-center justify-between gap-2.5 w-full shrink-0">
      <button
        type="button"
        onClick={onToggleSelectAll}
        className={`h-10 px-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer select-none shrink-0 ${
          isSomeSelected
            ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
        }`}
        aria-label={isSomeSelected ? 'Deselect all words' : 'Select all words'}
      >
        {renderSelectionIcon()}
        <span className="whitespace-nowrap">
          {isSomeSelected ? `${selectedCount} Selected` : 'Select All'}
        </span>
      </button>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          disabled={!isSomeSelected}
          onClick={onRestoreSelected}
          className={`h-10 w-24 sm:w-28 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all select-none shadow-sm shrink-0 ${
            isSomeSelected
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white active:scale-95 cursor-pointer shadow-emerald-500/20'
              : DISABLED_ACTION_CLASS
          }`}
        >
          <RotateCcw size={15} className="shrink-0" />
          <span>Restore</span>
        </button>

        <button
          type="button"
          disabled={!isSomeSelected}
          onClick={onDeleteSelected}
          className={`h-10 w-24 sm:w-28 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all select-none shadow-sm shrink-0 ${
            isSomeSelected
              ? 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white active:scale-95 cursor-pointer shadow-rose-500/20'
              : DISABLED_ACTION_CLASS
          }`}
        >
          <Trash2 size={15} className="shrink-0" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );
};
