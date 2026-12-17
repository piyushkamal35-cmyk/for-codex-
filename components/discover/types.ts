export interface DiscoverItem {
  id: string;
  english: string;
  hanzi: string;
  pinyin: string;
  example?: string;
  memorizationTip?: string;
}

export interface WordSwipeModalProps {
  onClose: () => void;
  addPredefinedWord: (wordData: Omit<DiscoverItem, 'id'>) => Promise<void>;
  discoveredWords: DiscoverItem[];
  discoveredSentences: DiscoverItem[];
  removeDiscoveredWord: (id: string, hanzi?: string) => Promise<void>;
  removeDiscoveredSentence: (id: string, hanzi?: string) => Promise<void>;
  isRefillingWords?: boolean;
  isRefillingSentences?: boolean;
}
