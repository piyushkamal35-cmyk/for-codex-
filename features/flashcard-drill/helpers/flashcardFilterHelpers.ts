import { VocabularyWord } from '../../../types';
import { FlashcardFilterMode, FlashcardFilterCounts, FlashcardFilterOption } from '../types';

export const FLASHCARD_FILTER_OPTIONS: readonly FlashcardFilterOption[] = [
  {
    id: 'all',
    title: 'All Words',
    subtitle: 'Entire vocabulary collection',
    description: 'Shuffle and review every word currently in your personal deck.',
    badge: 'Complete Deck',
    iconName: 'sparkles',
    accentColor: 'indigo',
  },
  {
    id: 'mastered',
    title: 'Mastered',
    subtitle: 'Strengthen long-term memory',
    description: 'Drill words you have previously mastered to ensure zero memory decay.',
    badge: 'Reinforcement',
    iconName: 'check-circle',
    accentColor: 'emerald',
  },
  {
    id: 'unmastered',
    title: 'Unmastered',
    subtitle: 'Focus on learning queue',
    description: 'Target new and challenging words that are still actively being memorized.',
    badge: 'Active Priority',
    iconName: 'target',
    accentColor: 'amber',
  },
];

export const calculateFilterCounts = (words: VocabularyWord[]): FlashcardFilterCounts => {
  const masteredCount = words.filter((w) => w.mastered).length;
  return {
    all: words.length,
    mastered: masteredCount,
    unmastered: words.length - masteredCount,
  };
};

export const filterWordsByMode = (
  words: VocabularyWord[],
  mode: FlashcardFilterMode
): VocabularyWord[] => {
  switch (mode) {
    case 'mastered':
      return words.filter((w) => w.mastered);
    case 'unmastered':
      return words.filter((w) => !w.mastered);
    case 'all':
    default:
      return [...words];
  }
};
