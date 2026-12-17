import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Volume2, Loader2 } from 'lucide-react';
import { ExampleSentenceInfo } from './types';

interface FlashcardExampleSectionProps {
  currentExample: string;
  isEnriching: boolean;
  formattedExample: ExampleSentenceInfo;
  isPlayingExample: boolean;
  onPlayExampleAudio: (e: React.MouseEvent) => void;
}

export const FlashcardExampleSection: React.FC<FlashcardExampleSectionProps> = ({
  currentExample,
  isEnriching,
  formattedExample,
  isPlayingExample,
  onPlayExampleAudio,
}) => {
  if (!currentExample && !isEnriching) return null;

  return (
    <div className="bg-slate-50/90 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 text-left relative shadow-xs">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <BookOpen size={14} />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Example Sentence
          </span>
        </div>

        {currentExample && (
          <button
            onClick={onPlayExampleAudio}
            title="Listen to example pronunciation (Pinyin only)"
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all active:scale-95 overflow-hidden ${
              isPlayingExample
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-500/30'
                : 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500 shadow-2xs'
            }`}
          >
            {isPlayingExample && (
              <motion.span
                initial={{ scale: 0.8, opacity: 0.8 }}
                animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                transition={{ repeat: Infinity, duration: 1.1, ease: 'easeOut' }}
                className="absolute inset-0 rounded-xl bg-white/30 pointer-events-none"
              />
            )}
            <Volume2 size={14} className={isPlayingExample ? 'animate-bounce' : ''} />
            <span>{isPlayingExample ? 'Playing...' : 'Listen'}</span>
          </button>
        )}
      </div>

      {isEnriching && !currentExample ? (
        <div className="flex items-center gap-2 py-3 text-sm text-slate-400">
          <Loader2 size={16} className="animate-spin text-indigo-500" />
          <span>Generating example sentence...</span>
        </div>
      ) : (
        <div className="space-y-1.5">
          <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 font-sans leading-relaxed">
            {formattedExample.pinyin}
          </p>
          {formattedExample.english && (
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-normal">
              ({formattedExample.english})
            </p>
          )}
        </div>
      )}
    </div>
  );
};
