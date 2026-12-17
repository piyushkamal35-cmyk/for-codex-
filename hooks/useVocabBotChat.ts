import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  ExistingWordItem,
  ProposedWord,
  VocabBotMessage,
  VocabBotModalProps,
} from '../components/vocabBot/types';
import { findDuplicateWord } from '../components/vocabBot/duplicateUtils';
import { geminiService } from '../geminiService';

const SUGGESTION_POOLS: string[][] = [
  ['Coffee ☕', 'Delicious 😋', 'Airplane ✈️', 'Library 📚'],
  ['Dumplings 🥟', 'Sunset 🌅', 'Music 🎵', 'Umbrella ☂️'],
  ['Bicycle 🚲', 'Star 🌟', 'Watermelon 🍉', 'Friend 🤝'],
  ['Rain 🌧️', 'Book 📖', 'Green Tea 🍵', 'Kitten 🐱'],
  ['Mountain 🏔️', 'Smile 😊', 'Breakfast 🥞', 'Train 🚆'],
];

function createDefaultWelcomeMessage(id: string): VocabBotMessage {
  return {
    id,
    sender: 'bot',
    pinyin: 'Nǐ hǎo!',
    hanzi: '你好！',
    english: '',
  };
}

function createDuplicateWordMessage(id: string, dup: ExistingWordItem): VocabBotMessage {
  return {
    id,
    sender: 'bot',
    pinyin: dup.pinyin,
    hanzi: dup.hanzi,
    english: `"${dup.english}" is already in your vocabulary! ✨`,
    duplicateWord: dup,
  };
}

function buildInitialMessage(
  initialQuery: string,
  existingWords: ExistingWordItem[]
): VocabBotMessage {
  const trimmedQuery = initialQuery.trim();
  if (!trimmedQuery) {
    return createDefaultWelcomeMessage('welcome_default');
  }

  const dup = findDuplicateWord(trimmedQuery, existingWords);
  if (dup) {
    return createDuplicateWordMessage('welcome_init_dup', dup);
  }

  return {
    id: 'welcome_init',
    sender: 'bot',
    pinyin: `Yào tiānjiā "${trimmedQuery}" ma?`,
    hanzi: `要添加“${trimmedQuery}”吗？`,
    english: `Translate & add "${trimmedQuery}" to your deck? ✨`,
  };
}

interface UseVocabBotChatParams {
  isOpen: boolean;
  initialQuery: string;
  onAddWord: VocabBotModalProps['onAddWord'];
  existingWords: ExistingWordItem[];
}

export function useVocabBotChat({
  isOpen,
  initialQuery,
  onAddWord,
  existingWords,
}: UseVocabBotChatParams) {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<VocabBotMessage[]>([]);
  const [suggestionPoolIndex, setSuggestionPoolIndex] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialHandledRef = useRef(false);
  const refreshTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      initialHandledRef.current = false;
      return;
    }

    if (initialHandledRef.current) return;
    initialHandledRef.current = true;
    setMessages([buildInitialMessage(initialQuery, existingWords)]);
  }, [isOpen, initialQuery, existingWords]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || loading) return;

    setInputText('');

    const userMessage: VocabBotMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      english: text,
    };

    setMessages((prev) => [...prev, userMessage]);

    const directDuplicate = findDuplicateWord(text, existingWords);
    if (directDuplicate) {
      setMessages((prev) => [
        ...prev,
        createDuplicateWordMessage(`bot_dup_${Date.now()}`, directDuplicate),
      ]);
      return;
    }

    setLoading(true);

    try {
      const history = messages.slice(-8).map((m) => ({
        sender: m.sender,
        text: m.english,
      }));

      const response = await geminiService.sendVocabBotMessage(
        text,
        history,
        existingWords.map((w) => `${w.english} (${w.hanzi})`)
      );

      const proposedWord = response.proposedWord || null;
      if (proposedWord) {
        const proposedDup =
          findDuplicateWord(proposedWord.english, existingWords) ||
          findDuplicateWord(proposedWord.hanzi, existingWords);

        if (proposedDup) {
          setMessages((prev) => [
            ...prev,
            createDuplicateWordMessage(`bot_${Date.now()}`, proposedDup),
          ]);
          return;
        }
      }

      const botMessage: VocabBotMessage = {
        id: `bot_${Date.now()}`,
        sender: 'bot',
        english: response.english,
        hanzi: response.hanzi,
        pinyin: response.pinyin,
        proposedWord,
        proposedWordStatus: proposedWord ? 'pending' : undefined,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: unknown) {
      console.error('Failed to send message to vocab bot:', err);
      toast.error('Vocab Bot encountered a hiccup. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmWord = async (messageId: string, word: ProposedWord) => {
    try {
      await onAddWord(word);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, proposedWordStatus: 'added' } : msg
        )
      );
      toast.success(`"${word.english}" added to vocabulary! 🎉`);
    } catch {
      toast.error('Failed to add word to vocabulary.');
    }
  };

  const handleCancelWord = (messageId: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, proposedWordStatus: 'cancelled' } : msg
      )
    );
  };

  const handleRefreshSuggestions = () => {
    setIsRefreshing(true);
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }
    refreshTimeoutRef.current = setTimeout(() => {
      setSuggestionPoolIndex((prev) => (prev + 1) % SUGGESTION_POOLS.length);
      setIsRefreshing(false);
      refreshTimeoutRef.current = null;
    }, 250);
  };

  const handleClearHistory = () => {
    setMessages([createDefaultWelcomeMessage(`welcome_reset_${Date.now()}`)]);
    setInputText('');
    setLoading(false);
    toast.success('Started new chat session ✨');
  };

  return {
    inputText,
    setInputText,
    loading,
    messages,
    suggestions: SUGGESTION_POOLS[suggestionPoolIndex],
    isRefreshing,
    messagesEndRef,
    handleSendMessage,
    handleConfirmWord,
    handleCancelWord,
    handleRefreshSuggestions,
    handleClearHistory,
  };
}
