import { VocabularyWord } from '../../types';

export interface FlashcardModalProps {
  word: VocabularyWord;
  onClose: () => void;
  onToggleMastered: (id: string) => void;
  onDelete: (id: string) => void;
  onPractice: (id: string, isMastered: boolean) => void;
  onUpdateWord?: (id: string, updates: { example?: string; memorizationTip?: string }) => void;
}

export interface ExampleSentenceInfo {
  pinyin: string;
  english?: string;
  speakableText?: string;
}
