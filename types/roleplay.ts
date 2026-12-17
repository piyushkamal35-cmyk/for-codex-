export interface RoleplayPhrase {
  hanzi: string;
  pinyin: string;
  english: string;
}

export interface RoleplayScenario {
  id: string;
  title: string;
  chineseTitle: string;
  emoji: string;
  level: 'HSK 1' | 'HSK 2' | 'HSK 3' | 'HSK 4+';
  levelColor: string;
  category: 'Dining' | 'Travel' | 'Shopping' | 'Daily Life';
  description: string;
  characterName: string;
  characterRole: string;
  characterAvatar: string;
  objective: string;
  initialPinyin: string;
  initialHanzi: string;
  initialEnglish: string;
  suggestedFirstReplies: RoleplayPhrase[];
  targetVocab: RoleplayPhrase[];
}

export interface RoleplayMessage {
  id: string;
  sender: 'npc' | 'user';
  hanzi?: string;
  pinyin: string;
  english: string;
  userSpoken?: string;
  correction?: string | null;
  suggestion?: string | null;
  suggestedReplies?: RoleplayPhrase[];
  isGoalAchieved?: boolean;
  time: string;
}

export interface RoleplayEvaluation {
  stars: number;
  xpEarned: number;
  fluencyScore: number;
  feedback: string;
  strengths: string[];
  keyVocabPracticed: RoleplayPhrase[];
}
