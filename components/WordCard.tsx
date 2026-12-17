import React, { memo } from 'react';
import { motion } from 'motion/react';
import { VocabularyWord } from '../types';
import { CheckCircle, Circle, Volume2, Check } from 'lucide-react';

interface WordCardProps {
  word: VocabularyWord;
  isPlaying: boolean;
  isMultiSelectMode: boolean;
  isSelected: boolean;
  viewMode?: 'grid' | 'list';
  onSelect: (word: VocabularyWord) => void;
  onToggleSelect: (id: string, event: React.MouseEvent) => void;
  onToggleMastered: (id: string) => void;
  onSpeak: (word: VocabularyWord) => void;
}

const AUDIO_WAVE_BARS = [
  { heightClass: 'h-2.5', delay: '0.1s', duration: '0.5s' },
  { heightClass: 'h-1.5', delay: '0.2s', duration: '0.4s' },
  { heightClass: 'h-3', delay: '0.3s', duration: '0.5s' },
];

export const WordCard = memo(({
  word,
  isPlaying,
  isMultiSelectMode,
  isSelected,
  viewMode = 'grid',
  onSelect,
  onToggleSelect,
  onToggleMastered,
  onSpeak,
}: WordCardProps) => {
  const isList = viewMode === 'list';

  const handleSpeakClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSpeak(word);
  };

  const handleMasteryClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleMastered(word.id);
  };

  const renderMasteryIcon = (size: number, circleClassName?: string) =>
    word.mastered ? (
      <CheckCircle
        size={size}
        className="text-emerald-500 fill-emerald-100 dark:fill-emerald-950"
      />
    ) : (
      <Circle size={size} className={circleClassName} />
    );

  const renderSelectionBox = (sizeClassName: string, iconSize: number) =>
    isMultiSelectMode && (
      <div
        className={`${sizeClassName} rounded-md border flex items-center justify-center shrink-0 transition-transform duration-150 ${
          isSelected
            ? 'bg-indigo-500 border-indigo-500 scale-105'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
        }`}
      >
        {isSelected && <Check size={iconSize} className="text-white" strokeWidth={3} />}
      </div>
    );

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: -10, transition: { duration: 0.2 } }}
      transition={{ opacity: { duration: 0.2 }, scale: { duration: 0.2 } }}
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      whileTap={{ scale: 0.99 }}
      id={`word-card-${word.id}`}
      onClick={(e) => (isMultiSelectMode ? onToggleSelect(word.id, e) : onSelect(word))}
      className={`group relative cursor-pointer rounded-2xl overflow-hidden contain-card gpu-accelerated transition-all duration-200 border ${
        isPlaying
          ? 'scale-[1.01] shadow-lg z-20 border-indigo-500 dark:border-indigo-400 bg-indigo-50/30 dark:bg-indigo-950/40 ring-1 ring-indigo-500/50'
          : 'bg-white dark:bg-slate-800/90 border-slate-200/80 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 shadow-xs hover:shadow-md'
      } ${isMultiSelectMode && isSelected ? 'border-indigo-500 dark:border-indigo-400 ring-2 ring-indigo-400/50' : ''} ${
        isList ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'
      }`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br transition-opacity duration-300 pointer-events-none ${
          isPlaying
            ? 'from-indigo-50/80 to-cyan-50/80 dark:from-indigo-950/40 dark:to-cyan-950/40 opacity-100'
            : word.mastered
              ? 'from-emerald-50/25 to-teal-50/25 dark:from-emerald-950/20 dark:to-teal-950/20 opacity-100'
              : 'from-white/40 to-slate-50/40 dark:from-slate-800/40 dark:to-slate-900/60 opacity-0 group-hover:opacity-100'
        }`}
      />

      {isList ? (
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            {renderSelectionBox('w-5 h-5', 14)}

            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 min-w-0">
              <span className="text-2xl sm:text-3xl font-medium text-slate-900 dark:text-slate-100 text-zh tracking-tight shrink-0">
                {word.hanzi}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-indigo-500 dark:text-indigo-400">
                  {word.pinyin}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 hidden sm:inline">
                  ·
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide truncate">
                  {word.english}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleSpeakClick}
              className="p-2 text-slate-400 hover:text-indigo-500 dark:text-slate-400 dark:hover:text-indigo-300 transition-colors rounded-xl"
              aria-label="Listen"
              disabled={isMultiSelectMode}
            >
              <Volume2
                size={18}
                strokeWidth={isPlaying ? 2.5 : 1.8}
                className={isPlaying ? 'text-indigo-500 animate-pulse' : ''}
              />
            </button>
            <button
              type="button"
              onClick={handleMasteryClick}
              className="p-2 text-slate-400 hover:text-emerald-500 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors rounded-xl"
              aria-label="Toggle mastered"
              disabled={isMultiSelectMode}
            >
              {renderMasteryIcon(18)}
            </button>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex flex-col justify-between h-full min-h-[105px]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              {renderSelectionBox('w-4 h-4', 12)}
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 truncate">
                {word.english}
              </span>
            </div>

            <button
              type="button"
              onClick={handleMasteryClick}
              className="p-1 -mr-1 text-slate-400 hover:text-emerald-500 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors rounded-lg cursor-pointer"
              aria-label="Toggle mastered"
              disabled={isMultiSelectMode}
            >
              {renderMasteryIcon(19, 'stroke-[1.7]')}
            </button>
          </div>

          <div className="mb-1">
            <h2 className="text-3xl sm:text-4xl font-medium text-slate-900 dark:text-slate-100 font-display tracking-tight text-zh leading-tight">
              {word.hanzi}
            </h2>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <p
                className={`font-semibold text-sm sm:text-base ${
                  isPlaying
                    ? 'text-indigo-600 dark:text-indigo-300 font-bold'
                    : 'text-indigo-500 dark:text-indigo-400'
                }`}
              >
                {word.pinyin}
              </p>
              {isPlaying && (
                <div className="flex items-end gap-0.5 h-2.5">
                  {AUDIO_WAVE_BARS.map((bar, idx) => (
                    <div
                      key={idx}
                      className={`w-0.5 bg-indigo-500 dark:bg-indigo-400 rounded-full animate-bounce ${bar.heightClass}`}
                      style={{ animationDelay: bar.delay, animationDuration: bar.duration }}
                    />
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSpeakClick}
              className="p-1.5 -mr-1 text-slate-400 hover:text-indigo-500 dark:text-slate-400 dark:hover:text-indigo-300 transition-colors rounded-xl cursor-pointer"
              aria-label="Listen"
              disabled={isMultiSelectMode}
            >
              <Volume2
                size={19}
                strokeWidth={isPlaying ? 2.4 : 1.7}
                className={`transition-colors ${
                  isPlaying ? 'text-indigo-600 dark:text-indigo-300' : ''
                }`}
              />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
});
