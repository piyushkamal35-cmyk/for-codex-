import React, { useState, useEffect, useCallback, useRef } from 'react';
import { X, Heart, RefreshCw } from 'lucide-react';
import { useAnimation, PanInfo, motion, AnimatePresence } from 'motion/react';
import { geminiService } from '../geminiService';
import toast from 'react-hot-toast';
import { WordSwipeModalProps } from './discover/types';
import { DiscoverHeader } from './discover/DiscoverHeader';
import { DiscoverCard } from './discover/DiscoverCard';

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '100%' : '-100%',
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: {
      x: { type: 'spring', stiffness: 300, damping: 30 },
      opacity: { duration: 0.2 },
    },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? '-100%' : '100%',
    opacity: 0,
    transition: {
      x: { type: 'spring', stiffness: 300, damping: 30 },
      opacity: { duration: 0.2 },
    },
  }),
};

export const WordSwipeModal: React.FC<WordSwipeModalProps> = ({
  onClose,
  addPredefinedWord,
  discoveredWords = [],
  discoveredSentences = [],
  removeDiscoveredWord,
  removeDiscoveredSentence,
  isRefillingWords = false,
  isRefillingSentences = false,
}) => {
  const [activeTab, setActiveTab] = useState<'words' | 'sentences'>('words');
  const [direction, setDirection] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const controls = useAnimation();
  const audioTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTabChange = (newTab: 'words' | 'sentences') => {
    if (newTab === activeTab) return;
    setDirection(newTab === 'sentences' ? 1 : -1);
    setActiveTab(newTab);
    setDragOffset(0);
  };

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    const originalTouch = document.body.style.touchAction;
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.touchAction = originalTouch;
      if (audioTimeoutRef.current) {
        clearTimeout(audioTimeoutRef.current);
      }
      geminiService.cancelSpeech();
    };
  }, []);

  useEffect(() => {
    const items = activeTab === 'words' ? discoveredWords : discoveredSentences;
    if (items.length > 0) {
      geminiService.preloadWords(items.slice(0, 4).map((i) => ({ hanzi: i.hanzi })));
    }
  }, [discoveredWords, discoveredSentences, activeTab]);

  const currentItems = activeTab === 'words' ? discoveredWords : discoveredSentences;
  const currentItem = currentItems[0] || null;
  const nextItem = currentItems[1] || null;
  const isCurrentRefilling = activeTab === 'words' ? isRefillingWords : isRefillingSentences;

  const handlePlayPronunciation = useCallback(
    async (textToSpeak?: string) => {
      const text = textToSpeak || currentItem?.hanzi;
      if (!text) return;

      setIsPlayingAudio(true);
      if (audioTimeoutRef.current) clearTimeout(audioTimeoutRef.current);

      try {
        await geminiService.speak(text);
      } catch (err) {
        console.warn('Audio playback error:', err);
      } finally {
        audioTimeoutRef.current = setTimeout(() => {
          setIsPlayingAudio(false);
        }, 300);
      }
    },
    [currentItem]
  );

  const handleSwipe = async (swipeDirection: 'left' | 'right') => {
    const item = currentItem;
    if (!item) return;

    await controls.start({
      x: swipeDirection === 'right' ? 360 : -360,
      rotate: swipeDirection === 'right' ? 22 : -22,
      opacity: 0,
      transition: { duration: 0.2, ease: 'easeOut' },
    });

    controls.set({ x: 0, rotate: 0, opacity: 1 });
    setDragOffset(0);

    if (swipeDirection === 'right') {
      addPredefinedWord({
        english: item.english,
        hanzi: item.hanzi,
        pinyin: item.pinyin,
        example: item.example,
        memorizationTip: item.memorizationTip,
      }).catch((e) => console.error('[WordSwipeModal] addPredefinedWord error:', e));

      toast.success(
        activeTab === 'words'
          ? `Saved "${item.hanzi}" (${item.pinyin})`
          : 'Saved sentence to vocabulary',
        {
          icon: '✨',
          style: {
            borderRadius: '16px',
            background: '#18181B',
            color: '#F4F4F5',
            border: '1px solid rgba(255,255,255,0.1)',
          },
          duration: 2000,
        }
      );
    }

    if (activeTab === 'words') {
      removeDiscoveredWord(item.id, item.hanzi).catch((e) =>
        console.error('[WordSwipeModal] removeDiscoveredWord error:', e)
      );
      return;
    }

    removeDiscoveredSentence(item.id, item.hanzi).catch((e) =>
      console.error('[WordSwipeModal] removeDiscoveredSentence error:', e)
    );
  };

  const handleDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setDragOffset(info.offset.x);
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 85;
    if (info.offset.x > threshold) {
      handleSwipe('right');
      return;
    }
    if (info.offset.x < -threshold) {
      handleSwipe('left');
      return;
    }
    setDragOffset(0);
    controls.start({
      x: 0,
      rotate: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 400, damping: 28 },
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
          handleSwipe('right');
          break;
        case 'ArrowLeft':
          handleSwipe('left');
          break;
        case ' ':
        case 'ArrowUp':
          e.preventDefault();
          handlePlayPronunciation();
          break;
        case 'Escape':
          onClose();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentItem, activeTab]);

  return (
    <div
      id="discover-swipe-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xl animate-fade-in select-none"
    >
      <div className="relative w-full max-w-md h-full max-h-[760px] flex flex-col justify-between items-center py-2 sm:py-4">
        <DiscoverHeader
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onClose={onClose}
        />

        <div className="relative overflow-hidden w-full h-full flex-1 flex items-center justify-center my-2 sm:my-3 min-h-[380px]">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={activeTab}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="relative w-full h-full flex items-center justify-center"
            >
              {nextItem && currentItem && (
                <div className="absolute w-full max-w-[320px] sm:max-w-[340px] aspect-[3/4.2] rounded-[2rem] bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 shadow-xl translate-y-3 scale-95 opacity-50 pointer-events-none flex flex-col justify-between p-6 text-center">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                    Up next
                  </span>
                  <div className="text-3xl text-slate-400 dark:text-slate-500 font-serif font-semibold">
                    {nextItem.hanzi}
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500">{nextItem.pinyin}</div>
                </div>
              )}

              {currentItem ? (
                <DiscoverCard
                  currentItem={currentItem}
                  activeTab={activeTab}
                  itemsCount={currentItems.length}
                  isCurrentRefilling={isCurrentRefilling}
                  dragOffset={dragOffset}
                  controls={controls}
                  isPlayingAudio={isPlayingAudio}
                  onDrag={handleDrag}
                  onDragEnd={handleDragEnd}
                  onPlayPronunciation={handlePlayPronunciation}
                />
              ) : (
                <div className="w-full max-w-[330px] sm:max-w-[350px] aspect-[3/4.2] rounded-[2rem] p-8 flex flex-col items-center justify-center text-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl">
                  {isCurrentRefilling && <RefreshCw size={36} className="text-indigo-600 dark:text-indigo-400 animate-spin mb-4" />}
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
                    {isCurrentRefilling ? 'Refilling Queue...' : 'You’ve reached the end of this deck'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[220px]">
                    {isCurrentRefilling ? 'Preparing more cards.' : 'Switch decks or practice your saved vocabulary.'}
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div
          id="discover-swipe-action-controls"
          className="w-full flex items-center justify-center gap-10 py-1 z-20"
        >
          <button
            id="discover-skip-btn"
            disabled={!currentItem}
            onClick={() => handleSwipe('left')}
            className="w-14 h-14 rounded-full bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-900/60 text-rose-500 dark:text-rose-400 flex items-center justify-center hover:bg-rose-500 hover:text-white dark:hover:bg-rose-600 transition-all duration-200 active:scale-90 shadow-lg shadow-slate-200 dark:shadow-black/40 disabled:opacity-30 disabled:pointer-events-none"
            title="Skip (Left Arrow)"
          >
            <X size={24} strokeWidth={2.5} />
          </button>

          <button
            id="discover-save-btn"
            disabled={!currentItem}
            onClick={() => handleSwipe('right')}
            className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center hover:bg-emerald-500 transition-all duration-200 active:scale-90 shadow-lg shadow-emerald-600/30 disabled:opacity-30 disabled:pointer-events-none"
            title="Save to Vocabulary (Right Arrow)"
          >
            <Heart size={24} fill="currentColor" />
          </button>
        </div>
      </div>
    </div>
  );
};
