import React from 'react';
import { FlashcardDrillContainerProps } from '../types';
import { useFlashcardFilter } from '../logic/useFlashcardFilter';
import { FlashcardSetupView } from './FlashcardSetupView';
import { FlashcardActiveDrillView } from './FlashcardActiveDrillView';

export const FlashcardDrillContainer: React.FC<FlashcardDrillContainerProps> = ({
  words,
  onBack,
  toggleMastered,
  addXP,
}) => {
  const { selectedMode, counts, selectMode, resetMode } = useFlashcardFilter(words);

  if (!selectedMode) {
    return (
      <FlashcardSetupView
        counts={counts}
        onSelectOption={selectMode}
        onBack={onBack}
      />
    );
  }

  return (
    <FlashcardActiveDrillView
      words={words}
      mode={selectedMode}
      onBack={onBack}
      onChangeDeck={resetMode}
      toggleMastered={toggleMastered}
      addXP={addXP}
    />
  );
};
