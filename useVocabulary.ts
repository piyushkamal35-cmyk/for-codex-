import { useState, useMemo } from "react";
import { FilterType } from "./types";
import { useAuth } from "./contexts/AuthContext";
import { useVocabularyStats } from "./hooks/useVocabularyStats";
import { useDiscoverQueue } from "./hooks/useDiscoverQueue";
import { useVocabularyFirestore } from "./hooks/useVocabularyFirestore";
import { useVocabularyOperations } from "./hooks/useVocabularyOperations";

const stripDiacritics = (value: string): string =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export const useVocabulary = () => {
  const { user } = useAuth();
  const [filter, setFilter] = useState<FilterType>(FilterType.UNMASTERED);
  const [search, setSearch] = useState("");

  const {
    words,
    setWords,
    trashWords,
    initializing,
  } = useVocabularyFirestore(user);

  const {
    streak,
    shields,
    totalXP,
    weeklyXP,
    xpHistory,
    dailyCount,
    dailyAddGoal,
    playedAllToday,
    practiceCount,
    dailyPracticeGoal,
    dailyLessonCompletedToday,
    completeDailyLesson,
    incrementDailyWordCount,
    recordPlayAll,
    recordPractice,
    addXP,
  } = useVocabularyStats(user);

  const {
    discoveredWords,
    discoveredSentences,
    isRefillingWords,
    isRefillingSentences,
    removeDiscoveredWord,
    removeDiscoveredSentence,
    refreshDiscoverBuffer,
  } = useDiscoverQueue(user, words, trashWords, initializing);

  const {
    loading,
    addWord,
    addPredefinedWord,
    updateWordDetails,
    deleteWord,
    bulkDeleteWords,
    hardDeleteWord,
    restoreWord,
    bulkHardDelete,
    bulkRestore,
    toggleMastered,
    updateWordSRS,
  } = useVocabularyOperations({
    user,
    words,
    setWords,
    incrementDailyWordCount,
    addXP,
  });

  const filteredWords = useMemo(() => {
    const trimmedSearch = search.trim().toLowerCase();
    const isFilterAll = filter === FilterType.ALL;
    const isFilterMastered = filter === FilterType.MASTERED;

    if (!trimmedSearch && isFilterAll) {
      return words;
    }

    const cleanSearchPinyin = stripDiacritics(trimmedSearch);

    return words.filter((word) => {
      const matchesFilter =
        isFilterAll ||
        (isFilterMastered ? word.mastered : !word.mastered);

      if (!matchesFilter) return false;
      if (!trimmedSearch) return true;

      const eng = (word.english || "").toLowerCase();
      const hanzi = word.hanzi || "";
      const pinyin = (word.pinyin || "").toLowerCase();
      const cleanWordPinyin = stripDiacritics(pinyin);

      return (
        eng.includes(trimmedSearch) ||
        hanzi.includes(trimmedSearch) ||
        pinyin.includes(trimmedSearch) ||
        cleanWordPinyin.includes(cleanSearchPinyin)
      );
    });
  }, [words, search, filter]);

  const masteredCount = useMemo(() => words.filter((w) => w.mastered).length, [words]);

  return useMemo(() => ({
    words: filteredWords,
    trashWords,
    allWords: words,
    loading,
    initializing,
    addWord,
    addPredefinedWord,
    updateWordDetails,
    deleteWord,
    bulkDeleteWords,
    hardDeleteWord,
    restoreWord,
    bulkHardDelete,
    bulkRestore,
    toggleMastered,
    updateWordSRS,
    recordPlayAll,
    recordPractice,
    discoveredWords,
    discoveredSentences,
    removeDiscoveredWord,
    removeDiscoveredSentence,
    refreshDiscoverBuffer,
    isRefillingDiscover: isRefillingWords || isRefillingSentences,
    isRefillingWords,
    isRefillingSentences,
    filter,
    setFilter,
    search,
    setSearch,
    totalCount: words.length,
    masteredCount,
    streak,
    shields,
    totalXP,
    weeklyXP,
    xpHistory,
    addXP,
    dailyCount,
    dailyAddGoal,
    playedAllToday,
    practiceCount,
    dailyPracticeGoal,
    dailyLessonCompletedToday,
    completeDailyLesson,
  }), [
    filteredWords,
    trashWords,
    words,
    loading,
    initializing,
    addWord,
    addPredefinedWord,
    updateWordDetails,
    deleteWord,
    bulkDeleteWords,
    hardDeleteWord,
    restoreWord,
    bulkHardDelete,
    bulkRestore,
    toggleMastered,
    updateWordSRS,
    recordPlayAll,
    recordPractice,
    discoveredWords,
    discoveredSentences,
    removeDiscoveredWord,
    removeDiscoveredSentence,
    refreshDiscoverBuffer,
    isRefillingWords,
    isRefillingSentences,
    filter,
    setFilter,
    search,
    setSearch,
    masteredCount,
    streak,
    shields,
    totalXP,
    weeklyXP,
    xpHistory,
    addXP,
    dailyCount,
    dailyAddGoal,
    playedAllToday,
    practiceCount,
    dailyPracticeGoal,
    dailyLessonCompletedToday,
    completeDailyLesson,
  ]);
};
