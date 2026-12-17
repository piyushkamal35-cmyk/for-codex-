import { VocabularyWord } from '../../types';

export type FlashcardFilterMode = 'all' | 'mastered' | 'unmastered';

export interface FlashcardFilterOption {
  id: FlashcardFilterMode;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  iconName: 'sparkles' | 'check-circle' | 'target';
  accentColor: string;
}

export interface FlashcardFilterCounts {
  all: number;
  mastered: number;
  unmastered: number;
}

export interface FlashcardSetupViewProps {
  counts: FlashcardFilterCounts;
  onSelectOption: (mode: FlashcardFilterMode) => void;
  onBack: () => void;
}

export interface FlashcardDrillContainerProps {
  words: VocabularyWord[];
  onBack: () => void;
  toggleMastered: (id: string, silent?: boolean) => Promise<void>;
  addXP: (amount: number, reason: string) => Promise<void>;
}
