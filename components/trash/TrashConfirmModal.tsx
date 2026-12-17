import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Trash2 } from 'lucide-react';

interface TrashConfirmModalProps {
  isOpen: boolean;
  totalWordsCount: number;
  onCancel: () => void;
  onConfirmEmpty: () => void;
}

export const TrashConfirmModal: React.FC<TrashConfirmModalProps> = ({
  isOpen,
  totalWordsCount,
  onCancel,
  onConfirmEmpty,
}) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-30">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 12 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 max-w-sm w-full text-center space-y-4 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute -top-12 -right-12 w-28 h-28 bg-rose-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-900/60 text-rose-500 dark:text-rose-400 flex items-center justify-center mx-auto shadow-inner">
          <AlertTriangle size={28} className="animate-pulse" />
        </div>

        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            Permanently Empty Trash?
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            This will permanently erase all{' '}
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {totalWordsCount} {totalWordsCount === 1 ? 'word' : 'words'}
            </span>
            . This action is irreversible.
          </p>
        </div>

        <div className="flex items-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700/80 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirmEmpty}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-rose-600/25 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <Trash2 size={16} />
            <span>Empty All</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
