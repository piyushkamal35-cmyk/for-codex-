import React, { useState } from 'react';
import { Volume2, CheckCircle2 } from 'lucide-react';
import { ExistingWordItem } from './types';
import { geminiService } from '../../geminiService';

interface VocabBotDuplicateCardProps {
  word: ExistingWordItem;
}

export const VocabBotDuplicateCard: React.FC<VocabBotDuplicateCardProps> = ({ word }) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handleSpeak = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const textToSpeak = word.hanzi || word.pinyin;
    if (!textToSpeak || isPlayingAudio) return;
    try {
      setIsPlayingAudio(true);
      await geminiService.speak(textToSpeak, 'zh-CN', 0.85);
    } catch {
      return;
    } finally {
      setIsPlayingAudio(false);
    }
  };

  return (
    <div className="mt-2.5 overflow-hidden rounded-2xl border border-amber-200/80 dark:border-amber-900/50 bg-white dark:bg-slate-900/90 shadow-sm transition-all">
      <div className="p-3.5 sm:p-4">
        <div className="flex items-center flex-wrap gap-2">
          <span className="text-lg sm:text-xl font-bold tracking-tight text-amber-600 dark:text-amber-400 font-sans leading-snug break-words">
            {word.pinyin || word.english}
          </span>
          <button
            type="button"
            onClick={handleSpeak}
            disabled={isPlayingAudio}
            title="Listen to pronunciation"
            className="p-1 rounded-lg text-amber-500 hover:text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
            aria-label="Listen to pronunciation"
          >
            <Volume2 size={17} className={isPlayingAudio ? 'animate-pulse text-amber-600' : ''} />
          </button>
        </div>

        <div className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
          ({word.english})
        </div>
      </div>

      <div className="px-3.5 sm:px-4 py-2 bg-amber-50/70 dark:bg-amber-950/40 border-t border-amber-100 dark:border-amber-900/40 flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
        <span className="flex items-center gap-1.5 font-medium">
          <CheckCircle2 size={14} className="text-amber-600 dark:text-amber-400" />
          <span>Already in your deck</span>
        </span>
        <span className="font-semibold uppercase tracking-wider text-[10px]">Saved</span>
      </div>
    </div>
  );
};
