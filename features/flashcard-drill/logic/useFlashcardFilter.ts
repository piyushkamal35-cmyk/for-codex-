import { useState, useMemo } from 'react';
import { VocabularyWord } from '../../../types';
import { FlashcardFilterMode, FlashcardFilterCounts } from '../types';
import { calculateFilterCounts, filterWordsByMode } from '../helpers/flashcardFilterHelpers';

export interface UseFlashcardFilterResult {
  selectedMode: FlashcardFilterMode | null;
  counts: FlashcardFilterCounts;
  filteredWords: VocabularyWord[];
  selectMode: (mode: FlashcardFilterMode) => void;
  resetMode: () => void;
}

export const useFlashcardFilter = (words: VocabularyWord[]): UseFlashcardFilterResult => {
  const [selectedMode, setSelectedMode] = useState<FlashcardFilterMode | null>(null);

  const counts = useMemo(() => calculateFilterCounts(words), [words]);

  const filteredWords = useMemo(() => {
    if (!selectedMode) return [];
    return filterWordsByMode(words, selectedMode);
  }, [words, selectedMode]);

  const selectMode = (mode: FlashcardFilterMode) => {
    setSelectedMode(mode);
  };

  const resetMode = () => {
    setSelectedMode(null);
  };

  return {
    selectedMode,
    counts,
    filteredWords,
    selectMode,
    resetMode,
  };
};
