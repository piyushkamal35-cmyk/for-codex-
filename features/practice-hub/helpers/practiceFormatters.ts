import { PracticeModeConfig, PracticeStats } from '../types';
import { VocabularyWord } from '../../../types';

export const calculatePracticeStats = (
  words: VocabularyWord[],
  personalBest: number | null
): PracticeStats => {
  const total = words.length;
  const mastered = words.filter((w) => w.mastered).length;
  const learning = total - mastered;
  const percentage = total > 0 ? Math.round((mastered / total) * 100) : 0;

  return {
    totalWords: total,
    masteredCount: mastered,
    learningCount: learning,
    masteryPercentage: percentage,
    personalBest,
  };
};

export const PRACTICE_MODES: readonly PracticeModeConfig[] = [
  {
    id: 'quiz',
    title: 'Active Recall',
    badge: 'Comprehensive',
    category: 'CHARACTERS · PINYIN · MEANINGS',
    description:
      'Rigorous multiple-choice evaluation testing character recognition, tones, and definitions.',
    durationEstimate: '~2 min',
    xpReward: 30,
    minWordsRequired: 1,
    actionLabel: 'Launch Quiz',
    accent: 'indigo',
  },
  {
    id: 'swipe-mastery',
    title: 'Flashcard Drill',
    badge: 'High Velocity',
    category: 'SPACED REPETITION REVIEW',
    description:
      'Fast-paced card triage. Swipe or use arrow keys to mark words as mastered or keep in rotation.',
    durationEstimate: '~3 min',
    xpReward: 25,
    minWordsRequired: 1,
    actionLabel: 'Start Drill',
    accent: 'emerald',
  },
  {
    id: 'match-pinyin',
    title: 'Phonetic Match',
    badge: 'Acoustic Speed',
    category: 'PRONUNCIATION & MEANING PAIRS',
    description:
      'Link spoken tones and romanization directly to definitions under an active speed timer.',
    durationEstimate: '~1 min',
    xpReward: 20,
    minWordsRequired: 4,
    actionLabel: 'Play Match',
    accent: 'cyan',
  },
];

export const formatPersonalBest = (seconds: number | null): string => {
  if (seconds === null || seconds === undefined) return '29.9s';
  return `${seconds.toFixed(1)}s`;
};
