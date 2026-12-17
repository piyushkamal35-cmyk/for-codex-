import React from "react";
import { Trash2 } from "lucide-react";

interface BatchActionBarProps {
  selectedCount: number;
  totalWords: number;
  onSelectAll: () => void;
  onCancel: () => void;
  onDelete: () => void;
}

export const BatchActionBar: React.FC<BatchActionBarProps> = ({
  selectedCount,
  totalWords,
  onSelectAll,
  onCancel,
  onDelete,
}) => {
  return (
    <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <div className="pointer-events-auto flex items-center justify-between bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xl p-3 rounded-2xl animate-slide-up w-full max-w-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onSelectAll}
            className="px-3 py-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
          >
            {selectedCount === totalWords && totalWords > 0
              ? "Deselect All"
              : "Select All"}
          </button>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-md">
            {selectedCount} selected
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onDelete}
            disabled={selectedCount === 0}
            className="flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white text-sm font-bold rounded-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>
    </div>
  );
};
