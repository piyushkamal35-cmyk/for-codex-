import { VocabularyWord } from '../../types';

export interface MatchGameProps {
  words: VocabularyWord[];
  onBack: () => void;
  addXP: (amount: number, reason: string) => void;
  userId?: string;
  mode?: 'hanzi-english' | 'pinyin-english';
}

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuestionItem {
  id: string;
  word: VocabularyWord;
  options: QuizOption[];
}

export type QuestionCountMode = 'unmastered' | '5' | '10' | 'all';
