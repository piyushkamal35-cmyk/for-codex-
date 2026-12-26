import React from 'react';
import { Loader2, Plus, Bot } from 'lucide-react';

interface WordInputProps {
  inputWord: string;
  setInputWord: (word: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  onOpenVocabBot?: () => void;
}

export const WordInput: React.FC<WordInputProps> = ({
  inputWord,
  setInputWord,
  handleSubmit,
  loading,
  onOpenVocabBot,
}) => {
  return (
    <section className="relative mb-8 group">
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-300 via-cyan-300 to-emerald-300 dark:from-indigo-600 dark:via-cyan-600 dark:to-emerald-600 rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity duration-700 pointer-events-none" />
      <form
        onSubmit={handleSubmit}
        className="relative flex flex-col sm:flex-row gap-2 bg-white dark:bg-slate-800/95 backdrop-blur-xl p-2 sm:p-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-700 shadow-xl shadow-slate-200/60 dark:shadow-slate-950/80 transition-all focus-within:border-indigo-300 dark:focus-within:border-indigo-500"
      >
        <div className="relative flex-1 flex items-center">
          <input
            type="text"
            value={inputWord}
            onChange={(e) => setInputWord(e.target.value)}
            placeholder={onOpenVocabBot ? "Type any English word (e.g., 'Awesome')" : "Offline dictionary • Try ‘water’ or 水"}
            className="w-full pl-4 sm:pl-5 pr-12 py-3 sm:py-3.5 bg-transparent focus:ring-0 focus:outline-none transition-all text-slate-900 dark:text-white font-semibold text-base sm:text-lg placeholder-slate-400 dark:placeholder-slate-500"
          />
          {onOpenVocabBot && (
            <button
              type="button"
              onClick={onOpenVocabBot}
              title="Chat with AI Vocab Bot"
              className="absolute right-2.5 flex items-center justify-center w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-full bg-indigo-50 hover:bg-indigo-100/90 dark:bg-indigo-950/70 dark:hover:bg-indigo-900/80 border border-indigo-200/80 dark:border-indigo-800/80 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 shadow-xs hover:shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer group/bot"
            >
              <Bot
                size={17}
                className="transition-transform duration-200 group-hover/bot:rotate-6 group-hover/bot:scale-110"
              />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={loading || !inputWord.trim()}
          className="btn-premium btn-primary rounded-xl py-3 px-8 w-full sm:w-auto text-base gap-2"
        >
          {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Plus size={20} strokeWidth={2} />}
          <span>Add Word</span>
        </button>
      </form>
    </section>
  );
};
