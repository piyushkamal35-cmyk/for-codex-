export interface ProposedWord {
  english: string;
  hanzi: string;
  pinyin: string;
  isSentence?: boolean;
  example?: string;
  exampleHanzi?: string;
  examplePinyin?: string;
  exampleEnglish?: string;
  memorizationTip?: string;
}

export type ExistingWordItem = Omit<ProposedWord, 'pinyin'> & {
  pinyin?: string;
};

export interface VocabBotMessage {
  id: string;
  sender: 'user' | 'bot';
  english: string;
  hanzi?: string;
  pinyin?: string;
  proposedWord?: ProposedWord | null;
  proposedWordStatus?: 'pending' | 'added' | 'cancelled';
  duplicateWord?: ExistingWordItem;
}

export interface VocabBotModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  onAddWord: (wordData: {
    english: string;
    hanzi: string;
    pinyin: string;
    example?: string;
    memorizationTip?: string;
  }) => Promise<void> | void;
  existingWords?: ExistingWordItem[];
}
