import { VocabularyWord } from '../../types';

export type PracticeModeId = 'quiz' | 'swipe-mastery' | 'match-pinyin';

export type ModeAccentColor = 'indigo' | 'emerald' | 'cyan';

export interface PracticeModeConfig {
  id: PracticeModeId;
  title: string;
  badge: string;
  category: string;
  description: string;
  durationEstimate: string;
  xpReward: number;
  minWordsRequired: number;
  actionLabel: string;
  accent: ModeAccentColor;
}

export interface PracticeStats {
  totalWords: number;
  masteredCount: number;
  learningCount: number;
  masteryPercentage: number;
  personalBest: number | null;
}

export interface PracticeHubProps {
  allWords: VocabularyWord[];
  personalBest: number | null;
  onSelectMode: (mode: PracticeModeId) => void;
  onBackToDashboard: () => void;
}
