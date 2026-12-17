import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trash2, Clock, Sparkles } from 'lucide-react';
import { VocabularyWord } from '../types';
import toast from 'react-hot-toast';
import { TrashWordCard } from './trash/TrashWordCard';
import { TrashFloatingDock } from './trash/TrashFloatingDock';
import { TrashConfirmModal } from './trash/TrashConfirmModal';

interface TrashModalProps {
  trashWords?: VocabularyWord[];
  words?: VocabularyWord[];
  onClose: () => void;
  onRestoreWord?: (id: string) => void;
  onRestore?: (id: string) => void;
  onRestoreMultiple?: (ids: string[]) => void;
  onBulkRestore?: (ids: string[]) => void;
  onPermanentDelete?: (id: string) => void;
  onHardDelete?: (id: string) => void;
  onEmptyTrash?: () => void;
  onBulkHardDelete?: (ids: string[]) => void;
}

const calculateDaysRemaining = (deletedAt?: number): number => {
  if (!deletedAt) return 30;
  const diff = 30 * 86400000 - (Date.now() - deletedAt);
  return Math.max(1, Math.ceil(diff / 86400000));
};

export const TrashModal: React.FC<TrashModalProps> = ({
  trashWords: rawTrashWords,
  words: fallbackWords,
  onClose,
  onRestoreWord,
  onRestore,
  onRestoreMultiple,
  onBulkRestore,
  onPermanentDelete,
  onHardDelete,
  onBulkHardDelete,
}) => {
  const trashWords = rawTrashWords || fallbackWords || [];
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const restoreSingle = (id: string) => {
    if (onRestoreWord) onRestoreWord(id);
    else if (onRestore) onRestore(id);
    setSelectedIds((prev) => prev.filter((i) => i !== id));
  };

  const restoreMultiple = (ids: string[]) => {
    if (onRestoreMultiple) onRestoreMultiple(ids);
    else if (onBulkRestore) onBulkRestore(ids);
  };

  const deleteSingle = (id: string) => {
    if (onPermanentDelete) onPermanentDelete(id);
    else if (onHardDelete) onHardDelete(id);
    setSelectedIds((prev) => prev.filter((i) => i !== id));
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    setSelectedIds(selectedIds.length > 0 ? [] : trashWords.map((w) => w.id));
  };

  const handleRestoreSelected = () => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    restoreMultiple(selectedIds);
    toast.success(`Restored ${count} word${count > 1 ? 's' : ''}!`);
    setSelectedIds([]);
  };

  const handleConfirmPermanentDelete = () => {
    const count = selectedIds.length;
    if (onBulkHardDelete) {
      onBulkHardDelete(selectedIds);
    } else {
      selectedIds.forEach((id) => deleteSingle(id));
    }
    toast.success(`Permanently deleted ${count} item${count > 1 ? 's' : ''}`);
    setSelectedIds([]);
    setConfirmDelete(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[28px] sm:rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative"
      >
        <div className="p-5 sm:p-6 pb-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/60 flex items-center justify-center text-rose-500 shadow-inner">
              <Trash2 size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  Trash Bin
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-mono font-bold">
                  {trashWords.length}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 font-medium">
                <Clock size={11} className="shrink-0" /> Items automatically purge after 30 days
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer active:scale-95"
            title="Close modal"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-2.5 min-h-[240px]">
          {trashWords.length > 0 ? (
            trashWords.map((word) => (
              <TrashWordCard
                key={word.id}
                word={word}
                isSelected={selectedIds.includes(word.id)}
                daysRemaining={calculateDaysRemaining(word.deletedAt)}
                onToggleSelect={handleToggleSelect}
                onRestore={restoreSingle}
                onPermanentDelete={deleteSingle}
              />
            ))
          ) : (
            <div className="py-20 text-center flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-center text-slate-400 dark:text-slate-500 shadow-inner">
                <Sparkles size={28} className="text-emerald-500 dark:text-emerald-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  Trash bin is squeaky clean!
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                  Deleted vocabulary cards will safely stay here for 30 days before being purged.
                </p>
              </div>
            </div>
          )}
        </div>

        {trashWords.length > 0 && (
          <TrashFloatingDock
            selectedCount={selectedIds.length}
            isAllSelected={selectedIds.length === trashWords.length}
            onToggleSelectAll={handleToggleSelectAll}
            onRestoreSelected={handleRestoreSelected}
            onDeleteSelected={() => selectedIds.length > 0 && setConfirmDelete(true)}
          />
        )}

        <AnimatePresence>
          <TrashConfirmModal
            isOpen={confirmDelete}
            totalWordsCount={selectedIds.length}
            onCancel={() => setConfirmDelete(false)}
            onConfirmEmpty={handleConfirmPermanentDelete}
          />
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
