import { useMemo } from 'react';
import { VocabularyWord } from '../../../types';
import { PracticeModeConfig, PracticeStats } from '../types';
import { calculatePracticeStats, PRACTICE_MODES } from '../helpers/practiceFormatters';

interface UsePracticeHubDataResult {
  stats: PracticeStats;
  modes: readonly PracticeModeConfig[];
  isModeAvailable: (modeId: PracticeModeConfig['id']) => boolean;
  getModeDisabledReason: (modeId: PracticeModeConfig['id']) => string | null;
}

export const usePracticeHubData = (
  words: VocabularyWord[],
  personalBest: number | null
): UsePracticeHubDataResult => {
  const stats = useMemo(() => {
    return calculatePracticeStats(words, personalBest);
  }, [words, personalBest]);

  const isModeAvailable = (modeId: PracticeModeConfig['id']): boolean => {
    const config = PRACTICE_MODES.find((m) => m.id === modeId);
    if (!config) return false;
    return words.length >= config.minWordsRequired;
  };

  const getModeDisabledReason = (modeId: PracticeModeConfig['id']): string | null => {
    const config = PRACTICE_MODES.find((m) => m.id === modeId);
    if (!config) return null;
    if (words.length < config.minWordsRequired) {
      return `Requires ${config.minWordsRequired}+ words in deck (${words.length} available)`;
    }
    return null;
  };

  return {
    stats,
    modes: PRACTICE_MODES,
    isModeAvailable,
    getModeDisabledReason,
  };
};
