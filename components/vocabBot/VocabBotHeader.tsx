import React from 'react';
import { X, Trash2 } from 'lucide-react';
import { VocabBotLogo } from './VocabBotLogo';

interface VocabBotHeaderProps {
  onClose: () => void;
  onClearHistory: () => void;
}

export const VocabBotHeader: React.FC<VocabBotHeaderProps> = ({ onClose, onClearHistory }) => {
  return (
    <>
      <div className="w-full flex justify-center pt-2.5 pb-1 sm:hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shrink-0">
        <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
      </div>

      <div className="flex items-center justify-between px-4 sm:px-5 py-3 sm:py-3.5 border-b border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <VocabBotLogo size="md" showStatusDot />

          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-base tracking-tight">
              Pinypal Vocab Bot
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900 shadow-2xs">
              AI Helper
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onClearHistory}
            aria-label="Clear chat history and start new chat"
            title="Erase chat & start new session"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
          >
            <Trash2 size={18} strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Vocab Bot"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    </>
  );
};
