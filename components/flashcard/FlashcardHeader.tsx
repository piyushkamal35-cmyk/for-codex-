import React from 'react';
import { Trash2, CheckCircle, X } from 'lucide-react';

interface FlashcardHeaderProps {
  confirmDelete: boolean;
  isMastered: boolean;
  onDeleteClick: (e: React.MouseEvent) => void;
  onClose: () => void;
}

export const FlashcardHeader: React.FC<FlashcardHeaderProps> = ({
  confirmDelete,
  isMastered,
  onDeleteClick,
  onClose,
}) => {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
      <div className="flex items-center gap-2">
        <button
          onClick={onDeleteClick}
          className={`p-2 rounded-xl transition-all flex items-center gap-1.5 ${
            confirmDelete
              ? 'bg-rose-500 text-white shadow-sm shadow-rose-500/30'
              : 'text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-400'
          }`}
          title="Delete Word"
        >
          <Trash2 size={17} />
          {confirmDelete && <span className="text-xs font-bold pr-1">Confirm?</span>}
        </button>

        {isMastered && (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50">
            <CheckCircle size={12} className="fill-emerald-500 text-white" />
            <span>Mastered</span>
          </span>
        )}
      </div>

      <button
        onClick={onClose}
        className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
        title="Close"
      >
        <X size={20} />
      </button>
    </div>
  );
};
