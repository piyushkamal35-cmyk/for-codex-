import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { geminiService } from '../geminiService';
import { CheckCircle, Circle } from 'lucide-react';
import { formatExampleSentence } from '../utils';
import { FlashcardModalProps } from './flashcard/types';
import { FlashcardHeader } from './flashcard/FlashcardHeader';
import { FlashcardHero } from './flashcard/FlashcardHero';
import { FlashcardExampleSection } from './flashcard/FlashcardExampleSection';
import { FlashcardPronunciationSection } from './flashcard/FlashcardPronunciationSection';
import { FlashcardWritingTab } from './flashcard/FlashcardWritingTab';
import { useFlashcardAudioRecording } from '../hooks/useFlashcardAudioRecording';

export const FlashcardModal: React.FC<FlashcardModalProps> = ({
  word,
  onClose,
  onToggleMastered,
  onDelete,
  onPractice,
  onUpdateWord,
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'writing'>('details');
  const [currentExample, setCurrentExample] = useState(word.example || '');
  const [currentTip, setCurrentTip] = useState(word.memorizationTip || '');
  const [showTip, setShowTip] = useState(false);
  const [isEnriching, setIsEnriching] = useState(false);
  const [isFetchingTip, setIsFetchingTip] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [fullscreenCharIndex, setFullscreenCharIndex] = useState<number | null>(null);

  const [animCycle, setAnimCycle] = useState(0);
  const readyCountRef = useRef(0);
  const completedInCycleRef = useRef(0);
  const cycleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deleteConfirmTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const wordChars = useMemo(() => Array.from(word.hanzi), [word.hanzi]);

  const formattedExample = useMemo(
    () => formatExampleSentence(currentExample),
    [currentExample]
  );

  const {
    isPlayingAudio,
    isPlayingExample,
    handlePlayAudio,
    handlePlayExampleAudio,
    cleanupRecording,
  } = useFlashcardAudioRecording(
    word.hanzi,
    word.pinyin,
    onPractice,
    word.id,
    word.mastered
  );

  useEffect(() => {
    setShowTip(false);
  }, [word.id]);

  useEffect(() => {
    setCurrentExample(word.example || '');
    setCurrentTip(word.memorizationTip || '');

    if (!word.example && !word.memorizationTip) {
      let isMounted = true;
      setIsEnriching(true);
      geminiService
        .enrichWord(word.hanzi, word.pinyin, word.english)
        .then((res) => {
          if (!isMounted) return;
          if (res.example) setCurrentExample(res.example);
          if (res.memorizationTip) setCurrentTip(res.memorizationTip);
          if (res.example || res.memorizationTip) {
            onUpdateWord?.(word.id, {
              example: res.example,
              memorizationTip: res.memorizationTip,
            });
          }
        })
        .catch((err) => {
          console.warn('Auto-enrichment failed:', err);
        })
        .finally(() => {
          if (isMounted) setIsEnriching(false);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [word.id, word.hanzi, word.pinyin, word.english, word.example, word.memorizationTip, onUpdateWord]);

  const handleToggleTip = useCallback(async () => {
    const nextOpen = !showTip;
    setShowTip(nextOpen);

    if (!nextOpen || currentTip.trim() || isFetchingTip) {
      return;
    }

    setIsFetchingTip(true);
    try {
      const res = await geminiService.enrichWord(word.hanzi, word.pinyin, word.english);
      if (res.memorizationTip) {
        setCurrentTip(res.memorizationTip);
      }
      if (!currentExample && res.example) {
        setCurrentExample(res.example);
      }
      if (res.memorizationTip || (!currentExample && res.example)) {
        onUpdateWord?.(word.id, {
          ...(res.memorizationTip ? { memorizationTip: res.memorizationTip } : {}),
          ...(!currentExample && res.example ? { example: res.example } : {}),
        });
      }
    } catch (err) {
      console.warn('Failed to fetch memorization tip:', err);
    } finally {
      setIsFetchingTip(false);
    }
  }, [
    showTip,
    currentTip,
    isFetchingTip,
    word.id,
    word.hanzi,
    word.pinyin,
    word.english,
    currentExample,
    onUpdateWord,
  ]);

  useEffect(() => {
    setAnimCycle(0);
    readyCountRef.current = 0;
    completedInCycleRef.current = 0;
    if (cycleTimeoutRef.current) {
      clearTimeout(cycleTimeoutRef.current);
    }
    return () => {
      if (cycleTimeoutRef.current) {
        clearTimeout(cycleTimeoutRef.current);
      }
    };
  }, [word.hanzi, activeTab]);

  const handleCharReady = useCallback(() => {
    readyCountRef.current += 1;
    if (readyCountRef.current >= wordChars.length) {
      setAnimCycle(1);
    }
  }, [wordChars.length]);

  const handleCharAnimComplete = useCallback(() => {
    completedInCycleRef.current += 1;
    if (completedInCycleRef.current >= wordChars.length) {
      if (cycleTimeoutRef.current) clearTimeout(cycleTimeoutRef.current);
      cycleTimeoutRef.current = setTimeout(() => {
        completedInCycleRef.current = 0;
        setAnimCycle((c) => c + 1);
      }, 2500);
    }
  }, [wordChars.length]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.style.touchAction = '';
      if (deleteConfirmTimeoutRef.current) {
        clearTimeout(deleteConfirmTimeoutRef.current);
      }
      cleanupRecording();
    };
  }, [cleanupRecording]);

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirmDelete) {
      if (deleteConfirmTimeoutRef.current) {
        clearTimeout(deleteConfirmTimeoutRef.current);
      }
      onDelete(word.id);
      onClose();
      return;
    }

    setConfirmDelete(true);
    if (deleteConfirmTimeoutRef.current) {
      clearTimeout(deleteConfirmTimeoutRef.current);
    }
    deleteConfirmTimeoutRef.current = setTimeout(() => setConfirmDelete(false), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 14 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0, y: 14 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className={`relative w-full flex flex-col bg-white dark:bg-slate-900 rounded-[2.2rem] shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden ${
          activeTab === 'writing'
            ? 'max-w-2xl h-[92vh] sm:h-[86vh]'
            : 'max-w-lg max-h-[92vh]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <FlashcardHeader
          confirmDelete={confirmDelete}
          isMastered={word.mastered}
          onDeleteClick={handleDeleteClick}
          onClose={onClose}
        />

        <div className="flex-1 overflow-y-auto p-5 sm:p-7 scrollbar-hide space-y-6">
          <FlashcardHero
            english={word.english}
            hanzi={word.hanzi}
            pinyin={word.pinyin}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            tip={currentTip}
            showTip={showTip}
            isFetchingTip={isFetchingTip || isEnriching}
            onToggleTip={handleToggleTip}
          />

          <AnimatePresence mode="wait">
            {activeTab === 'details' ? (
              <motion.div
                key="details"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <FlashcardExampleSection
                  currentExample={currentExample}
                  isEnriching={isEnriching}
                  formattedExample={formattedExample}
                  isPlayingExample={isPlayingExample}
                  onPlayExampleAudio={(e) =>
                    handlePlayExampleAudio(formattedExample.speakableText || currentExample, e)
                  }
                />

                <FlashcardPronunciationSection
                  isPlayingAudio={isPlayingAudio}
                  onPlayAudio={handlePlayAudio}
                  targetHanzi={word.hanzi}
                  targetPinyin={word.pinyin}
                  english={word.english}
                  wordId={word.id}
                  isMastered={word.mastered}
                  onPractice={onPractice}
                />
              </motion.div>
            ) : (
              <motion.div
                key="writing"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <FlashcardWritingTab
                  wordChars={wordChars}
                  fullscreenCharIndex={fullscreenCharIndex}
                  setFullscreenCharIndex={setFullscreenCharIndex}
                  animCycle={animCycle}
                  handleCharReady={handleCharReady}
                  handleCharAnimComplete={handleCharAnimComplete}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {activeTab === 'details' && (
          <div className="p-4 px-6 border-t border-slate-100 dark:border-slate-800 shrink-0 bg-slate-50/50 dark:bg-slate-900/50">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleMastered(word.id);
              }}
              className={`w-full py-3 px-4 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-98 ${
                word.mastered
                  ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-xs'
              }`}
            >
              {word.mastered ? (
                <>
                  <CheckCircle size={16} />
                  <span>Marked as Mastered</span>
                </>
              ) : (
                <>
                  <Circle size={16} className="text-slate-400" />
                  <span>Mark as Mastered</span>
                </>
              )}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
