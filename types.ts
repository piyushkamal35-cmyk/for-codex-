export interface UserProfile {
  uid: string;
  email: string;
  notificationsEnabled: boolean;
  theme: 'light' | 'dark';
  createdAt: number;
}

export interface VocabularyWord {
  id: string;
  english: string;
  hanzi: string;
  pinyin: string;
  isSentence?: boolean;
  example?: string;
  memorizationTip?: string;
  mastered: boolean;
  createdAt: number;
  deletedAt?: number;
  srs?: {
    interval: number;
    easeFactor: number;
    repetitions: number;
    nextReviewDate: number;
  };
}

export interface PronunciationResult {
  rating: 'Good' | 'Fair' | 'Try Again';
  tip: string;
}

export enum FilterType {
  ALL = 'ALL',
  MASTERED = 'MASTERED',
  UNMASTERED = 'UNMASTERED'
}

export enum QuizMode {
  RANDOM = 'RANDOM',
  UNMASTERED_ONLY = 'UNMASTERED_ONLY',
}