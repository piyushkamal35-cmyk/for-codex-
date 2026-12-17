import React, { createContext, useContext, ReactNode } from 'react';
import { useVocabulary as useVocabularyHook } from '../useVocabulary';

type VocabularyContextType = ReturnType<typeof useVocabularyHook>;

const VocabularyContext = createContext<VocabularyContextType | undefined>(undefined);

export const VocabularyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const vocabularyData = useVocabularyHook();
  return (
    <VocabularyContext.Provider value={vocabularyData}>
      {children}
    </VocabularyContext.Provider>
  );
};

export const useVocabulary = (): VocabularyContextType => {
  const context = useContext(VocabularyContext);
  if (context === undefined) {
    throw new Error('useVocabulary must be used within a VocabularyProvider');
  }
  return context;
};
