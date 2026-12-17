import React, { useState } from 'react';
import { X, Volume2, Plus, Loader2, BookCheck } from 'lucide-react';
import { ProposedWord } from './types';
import { parseExample, isSentenceEntry } from './exampleUtils';
import { geminiService } from '../../geminiService';

interface VocabBotConfirmationCardProps {
  word: ProposedWord;
  status?: 'pending' | 'added' | 'cancelled';
  onConfirm: (word: ProposedWord) => Promise<void> | void;
  onCancel: () => void;
}

export const VocabBotConfirmationCard: React.FC<VocabBotConfirmationCardProps> = ({
  word,
  status = 'pending',
  onConfirm,
  onCancel,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isPlayingWordAudio, setIsPlayingWordAudio] = useState(false);
  const [isPlayingSentenceAudio, setIsPlayingSentenceAudio] = useState(false);

  const isSentence = isSentenceEntry(word);

  const parsedExample = !isSentence
    ? parseExample(
        word.example,
        word.exampleHanzi,
        word.examplePinyin,
        word.exampleEnglish
      )
    : null;

  const playSpeechAudio = async (
    e: React.MouseEvent,
    text: string | undefined,
    rate: number,
    isPlaying: boolean,
    setIsPlaying: (playing: boolean) => void
  ) => {
    e.stopPropagation();
    if (!text || isPlaying) return;
    try {
      setIsPlaying(true);
      await geminiService.speak(text, 'zh-CN', rate);
    } catch {
      return;
    } finally {
      setIsPlaying(false);
    }
  };

  const handleConfirmClick = async () => {
    if (status !== 'pending' || isAdding) return;
    setIsAdding(true);
    try {
      await onConfirm(word);
    } finally {
      setIsAdding(false);
    }
  };

  const hasExampleSection =
    !isSentence && parsedExample && (parsedExample.pinyin || parsedExample.english);

  const renderActionRow = () => {
    if (status === 'pending') {
      return (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleConfirmClick}
            disabled={isAdding}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs active:scale-98 transition-all disabled:opacity-50 cursor-pointer"
          >
            {isAdding ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Adding to Deck...</span>
              </>
            ) : (
              <>
                <Plus size={14} strokeWidth={2.5} />
                <span>Add to Vocabulary</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isAdding}
            title="Cancel"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      );
    }

    if (status === 'added') {
      return (
        <div className="flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
          <BookCheck size={14} />
          <span>Added to Vocabulary Deck!</span>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center gap-1 py-1.5 px-3 text-slate-400 dark:text-slate-500 text-xs font-medium">
        <X size={13} />
        <span>Cancelled</span>
      </div>
    );
  };

  return (
    <div className="mt-2.5 overflow-hidden rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-white dark:bg-slate-900 shadow-sm transition-all">
      <div className="p-3.5 sm:p-4">
        <div className="flex items-center flex-wrap gap-2">
          <span className="text-lg sm:text-xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400 font-sans leading-snug break-words">
            {word.pinyin}
          </span>

          <button
            type="button"
            onClick={(e) =>
              playSpeechAudio(
                e,
                word.hanzi || word.pinyin,
                0.85,
                isPlayingWordAudio,
                setIsPlayingWordAudio
              )
            }
            disabled={isPlayingWordAudio}
            title="Listen to pronunciation"
            className="p-1 rounded-lg text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
            aria-label="Listen to pronunciation"
          >
            <Volume2
              size={17}
              className={isPlayingWordAudio ? 'animate-pulse text-indigo-500' : ''}
            />
          </button>
        </div>

        <div className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
          ({word.english})
        </div>
      </div>

      {hasExampleSection && (
        <div className="border-t border-slate-100 dark:border-slate-800/80 px-3.5 sm:px-4 py-2.5 space-y-1 bg-slate-50/50 dark:bg-slate-950/20">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              {parsedExample.pinyin && (
                <div className="text-xs sm:text-sm text-indigo-600 dark:text-indigo-400 font-semibold leading-snug break-words">
                  {parsedExample.pinyin}
                </div>
              )}

              {parsedExample.english && (
                <div className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                  ({parsedExample.english})
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={(e) =>
                playSpeechAudio(
                  e,
                  parsedExample.hanzi || parsedExample.pinyin || word.example,
                  0.9,
                  isPlayingSentenceAudio,
                  setIsPlayingSentenceAudio
                )
              }
              disabled={isPlayingSentenceAudio}
              title="Listen to example sentence"
              className="shrink-0 p-1.5 rounded-full text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Listen to example sentence"
            >
              <Volume2
                size={14}
                className={isPlayingSentenceAudio ? 'animate-pulse text-indigo-500' : ''}
              />
            </button>
          </div>
        </div>
      )}

      {word.memorizationTip && (isSentence || hasExampleSection) && (
        <div className="border-t border-slate-100 dark:border-slate-800/80 px-3.5 sm:px-4 py-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 bg-slate-50/50 dark:bg-slate-950/20">
          <span>💡</span>
          <span className="italic">{word.memorizationTip}</span>
        </div>
      )}

      <div className="p-2.5 bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-100 dark:border-slate-800/80">
        {renderActionRow()}
      </div>
    </div>
  );
};
