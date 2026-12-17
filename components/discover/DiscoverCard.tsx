import React from 'react';
import { motion, AnimatePresence, PanInfo, useAnimation } from 'motion/react';
import { Heart, X, Volume2, Layers, RefreshCw } from 'lucide-react';
import { DiscoverItem } from './types';
import { formatExampleSentence } from '../../utils';

interface DiscoverCardProps {
  currentItem: DiscoverItem;
  activeTab: 'words' | 'sentences';
  itemsCount: number;
  isCurrentRefilling?: boolean;
  dragOffset: number;
  controls: ReturnType<typeof useAnimation>;
  isPlayingAudio: boolean;
  onDrag: (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => void;
  onDragEnd: (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => void;
  onPlayPronunciation: () => void;
}

export const DiscoverCard: React.FC<DiscoverCardProps> = ({
  currentItem,
  activeTab,
  itemsCount,
  isCurrentRefilling = false,
  dragOffset,
  controls,
  isPlayingAudio,
  onDrag,
  onDragEnd,
  onPlayPronunciation,
}) => {
  const exampleParsed = currentItem.example ? formatExampleSentence(currentItem.example) : null;

  return (
    <motion.div
      id="active-discover-card"
      key={currentItem.id}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDrag={onDrag}
      onDragEnd={onDragEnd}
      animate={controls}
      whileTap={{ cursor: 'grabbing' }}
      className="relative w-full max-w-[330px] sm:max-w-[350px] aspect-[3/4.2] rounded-[2rem] p-6 sm:p-7 flex flex-col justify-between items-center text-center cursor-grab active:cursor-grabbing border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl overflow-hidden transition-shadow"
      style={{ touchAction: 'none' }}
    >
      <AnimatePresence>
        {dragOffset > 30 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 20 }}
            animate={{ opacity: Math.min(dragOffset / 80, 1), scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-5 right-5 z-20 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-700 dark:text-emerald-300 font-black text-xs tracking-wider flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 backdrop-blur-md"
          >
            <Heart size={13} fill="currentColor" /> SAVE
          </motion.div>
        )}
        {dragOffset < -30 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: -20 }}
            animate={{ opacity: Math.min(Math.abs(dragOffset) / 80, 1), scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-5 left-5 z-20 px-3.5 py-1.5 rounded-full bg-rose-500/20 border border-rose-500 text-rose-700 dark:text-rose-300 font-black text-xs tracking-wider flex items-center gap-1.5 shadow-lg shadow-rose-500/20 backdrop-blur-md"
          >
            <X size={13} strokeWidth={3} /> SKIP
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full flex items-center justify-center pt-0.5">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100/90 dark:bg-slate-700/80 border border-slate-200 dark:border-slate-600/80 text-xs font-semibold text-slate-700 dark:text-slate-300 backdrop-blur-md shadow-sm">
          <Layers size={13} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="font-mono tracking-tight text-slate-900 dark:text-white font-bold">
            {itemsCount}
          </span>
          <span className="text-slate-400 dark:text-slate-400 text-[11px]">/ 20</span>
          {isCurrentRefilling && (
            <RefreshCw size={10} className="text-indigo-600 dark:text-indigo-400 animate-spin ml-0.5" />
          )}
        </div>
      </div>

      <div className="w-full flex-1 flex flex-col justify-center items-center space-y-4 my-2">
        <h3
          className={`font-semibold tracking-tight text-slate-900 dark:text-white select-text leading-tight font-serif ${
            activeTab === 'words'
              ? 'text-5xl sm:text-6xl'
              : 'text-2xl sm:text-3xl max-w-[290px] break-words'
          }`}
        >
          {currentItem.hanzi}
        </h3>

        <div className="flex items-center justify-center gap-2.5 flex-wrap px-2">
          <p
            className={`font-medium tracking-wide text-amber-600 dark:text-amber-400 select-text ${
              activeTab === 'words' ? 'text-xl sm:text-2xl font-mono' : 'text-base sm:text-lg font-mono'
            }`}
          >
            {currentItem.pinyin}
          </p>

          <button
            id="pronunciation-speaker-btn"
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPlayPronunciation();
            }}
            title="Play native audio"
            className={`relative p-2 rounded-full transition-all duration-200 border active:scale-90 ${
              isPlayingAudio
                ? 'bg-amber-500 text-white border-amber-400 shadow-md scale-105'
                : 'bg-slate-100 dark:bg-slate-700 text-amber-600 dark:text-amber-400 border-slate-200 dark:border-slate-600 hover:bg-amber-50 dark:hover:bg-slate-600'
            }`}
          >
            <Volume2 size={18} className={isPlayingAudio ? 'animate-pulse' : ''} />
          </button>
        </div>

        <div className="w-10 h-0.5 bg-slate-200 dark:bg-slate-700 rounded-full" />

        <p className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-200 select-text leading-snug px-3">
          {currentItem.english}
        </p>

        {activeTab === 'words' && (currentItem.example || currentItem.memorizationTip) && (
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 text-center max-w-[290px] space-y-1">
            {exampleParsed?.pinyin ? (
              <div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 font-sans">
                  {exampleParsed.pinyin}
                </p>
                {exampleParsed.english && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    ({exampleParsed.english})
                  </p>
                )}
              </div>
            ) : (
              <p className="italic">{currentItem.example || currentItem.memorizationTip}</p>
            )}
          </div>
        )}
      </div>

      <div className="w-full flex items-center justify-between text-[11px] font-medium text-slate-400 dark:text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-700/60 pointer-events-none">
        <span className="flex items-center gap-1 text-rose-500 dark:text-rose-400">
          <X size={11} /> Swipe left
        </span>
        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
          Swipe right <Heart size={11} fill="currentColor" />
        </span>
      </div>
    </motion.div>
  );
};
