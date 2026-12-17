import { useState, useEffect, useRef, useCallback } from 'react';
import { useAnimation, PanInfo } from 'motion/react';
import { VocabularyWord } from '../../../types';
import { FlashcardFilterMode } from '../types';
import { filterWordsByMode } from '../helpers/flashcardFilterHelpers';
import { geminiService } from '../../../geminiService';

interface UseFlashcardGameSessionProps {
  allWords: VocabularyWord[];
  mode: FlashcardFilterMode;
  toggleMastered: (id: string, silent?: boolean) => Promise<void>;
  addXP: (amount: number, reason: string) => Promise<void>;
}

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

type DragEvent = MouseEvent | TouchEvent | PointerEvent;

const playSwipeTone = (type: 'mastered' | 'unmastered') => {
  try {
    const AudioCtx =
      window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const isMastered = type === 'mastered';

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = isMastered ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(isMastered ? 523.25 : 329.63, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      isMastered ? 783.99 : 220.0,
      ctx.currentTime + 0.15
    );
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
    osc.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch {
  }
};

export const useFlashcardGameSession = ({
  allWords,
  mode,
  toggleMastered,
  addXP,
}: UseFlashcardGameSessionProps) => {
  const [deck, setDeck] = useState<VocabularyWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipedMastered, setSwipedMastered] = useState<VocabularyWord[]>([]);
  const [swipedUnmastered, setSwipedUnmastered] = useState<VocabularyWord[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const controls = useAnimation();
  const allWordsRef = useRef(allWords);
  allWordsRef.current = allWords;

  const initDeck = useCallback(
    (targetMode: FlashcardFilterMode = mode, customList?: VocabularyWord[]) => {
      const filtered = customList ?? filterWordsByMode(allWordsRef.current, targetMode);
      const shuffled = [...filtered].sort(() => Math.random() - 0.5);

      setDeck(shuffled);
      setCurrentIndex(0);
      setSwipedMastered([]);
      setSwipedUnmastered([]);
      setIsCompleted(false);
      setDragOffset(0);
      controls.set({ x: 0, opacity: 1, rotate: 0 });
    },
    [mode, controls]
  );

  useEffect(() => {
    initDeck(mode);
  }, [mode, initDeck]);

  const handlePronunciation = async () => {
    const currentWord = deck[currentIndex];
    if (!currentWord) return;

    if (isPlayingAudio) {
      geminiService.cancelSpeech();
      setIsPlayingAudio(false);
      return;
    }

    setIsPlayingAudio(true);
    try {
      await geminiService.speak(currentWord.hanzi);
    } finally {
      setIsPlayingAudio(false);
    }
  };

  const handleSwipe = async (direction: 'left' | 'right') => {
    const currentWord = deck[currentIndex];
    if (!currentWord) return;

    const isRight = direction === 'right';
    playSwipeTone(isRight ? 'mastered' : 'unmastered');

    await controls.start({
      x: isRight ? 360 : -360,
      opacity: 0,
      rotate: isRight ? 18 : -18,
      transition: { duration: 0.22, ease: 'easeOut' },
    });

    if (isRight) {
      if (!currentWord.mastered) {
        toggleMastered(currentWord.id, true).catch(console.error);
      }
      setSwipedMastered((prev) => [...prev, { ...currentWord, mastered: true }]);
    } else {
      if (currentWord.mastered) {
        toggleMastered(currentWord.id, true).catch(console.error);
      }
      setSwipedUnmastered((prev) => [...prev, { ...currentWord, mastered: false }]);
    }

    setDragOffset(0);
    controls.set({ x: 0, opacity: 1, rotate: 0 });

    const nextIndex = currentIndex + 1;
    if (nextIndex >= deck.length) {
      setIsCompleted(true);
      addXP(25, 'Completed Flashcard Drill').catch(console.error);
    } else {
      setCurrentIndex(nextIndex);
    }
  };

  const handleDrag = (_: DragEvent, info: PanInfo) => {
    setDragOffset(info.offset.x);
  };

  const handleDragEnd = (_: DragEvent, info: PanInfo) => {
    const threshold = 80;
    if (info.offset.x > threshold) {
      handleSwipe('right');
    } else if (info.offset.x < -threshold) {
      handleSwipe('left');
    } else {
      setDragOffset(0);
      controls.start({
        x: 0,
        opacity: 1,
        rotate: 0,
        transition: { type: 'spring', stiffness: 350, damping: 25 },
      });
    }
  };

  const replayUnmastered = () => {
    initDeck(mode, swipedUnmastered);
  };

  const restartFullDeck = () => {
    initDeck(mode);
  };

  return {
    deck,
    currentIndex,
    currentWord: deck[currentIndex],
    swipedMastered,
    swipedUnmastered,
    isCompleted,
    isPlayingAudio,
    dragOffset,
    controls,
    handleDrag,
    handleDragEnd,
    handlePronunciation,
    replayUnmastered,
    restartFullDeck,
  };
};
