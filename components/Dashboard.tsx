import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { AnimatePresence } from "motion/react";
import { useVocabulary } from "../contexts/VocabularyContext";
import { VocabularyWord } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { geminiService } from "../geminiService";
import { hasBackend } from "../utils/apiUrl";
import toast from "react-hot-toast";

import { WordCard } from "./WordCard";
import { SkeletonWordCard } from "./SkeletonWordCard";
import { WordInput } from "./WordInput";
import { DashboardHeader } from "./DashboardHeader";
import { BottomNav } from "./BottomNav";
import { exportVocabularyToPDF } from "../utils/exportPdf";
import { BatchActionBar } from "./dashboard/BatchActionBar";
import { EmptyVocabularyView } from "./dashboard/EmptyVocabularyView";
import { DashboardModals } from "./dashboard/DashboardModals";
import { DashboardToolbar, SortOption } from "./dashboard/DashboardToolbar";
import { VocabBotModal } from "./vocabBot/VocabBotModal";
import { useDashboardPlayback } from "../hooks/useDashboardPlayback";
import { useMultiSelect } from "../hooks/useMultiSelect";
import { useScheduledLesson } from "../hooks/useScheduledLesson";

const NEXT_SORT_BY: Record<SortOption, SortOption> = {
  newest: "alphabetical",
  alphabetical: "oldest",
  oldest: "newest",
};

export const Dashboard: React.FC = () => {
  const {
    words,
    trashWords,
    allWords,
    loading,
    initializing,
    addWord,
    addPredefinedWord,
    updateWordDetails,
    deleteWord,
    hardDeleteWord,
    restoreWord,
    bulkHardDelete,
    bulkRestore,
    bulkDeleteWords,
    toggleMastered,
    recordPlayAll,
    recordPractice,
    discoveredWords,
    discoveredSentences,
    removeDiscoveredWord,
    removeDiscoveredSentence,
    isRefillingWords,
    isRefillingSentences,
    filter,
    setFilter,
    search,
    setSearch,
    streak,
    shields,
    weeklyXP,
    playedAllToday,
    practiceCount,
    dailyPracticeGoal,
    dailyLessonCompletedToday,
    completeDailyLesson,
  } = useVocabulary();

  const { logout, user } = useAuth();

  const [inputWord, setInputWord] = useState("");
  const [selectedWord, setSelectedWord] = useState<VocabularyWord | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSwipeOpen, setIsSwipeOpen] = useState(false);
  const [isLessonOpen, setIsLessonOpen] = useState(false);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isStreakModalOpen, setIsStreakModalOpen] = useState(false);
  const [isShieldGuideOpen, setIsShieldGuideOpen] = useState(false);
  const [isVocabBotOpen, setIsVocabBotOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const handleCycleSort = useCallback(() => {
    setSortBy((prev) => NEXT_SORT_BY[prev]);
  }, []);

  const sortedWords = useMemo(() => {
    if (sortBy === "newest") return words;
    const list = [...words];
    if (sortBy === "alphabetical") {
      return list.sort((a, b) => (a.english || "").localeCompare(b.english || ""));
    }
    return list.reverse();
  }, [words, sortBy]);

  const { isPlayingAll, playingWordId, handlePlayAll, handleSpeakWord } = useDashboardPlayback(
    words,
    allWords,
    filter,
    recordPlayAll
  );

  const { isLessonReadyToday } = useScheduledLesson();

  const {
    isMultiSelectMode,
    setIsMultiSelectMode,
    selectedWordIds,
    handleToggleSelect,
    handleSelectAll,
    handleBulkDelete,
    clearSelection,
  } = useMultiSelect(words, bulkDeleteWords);

  const wordsRef = useRef(words);
  wordsRef.current = words;
  const wordIdsSignature = useMemo(() => words.map((w) => w.id).join(","), [words]);

  useEffect(() => {
    if (wordsRef.current.length > 0) {
      geminiService.preloadWords(wordsRef.current);
    }
  }, [wordIdsSignature]);

  useEffect(() => {
    if (selectedWord) {
      const updatedWord = words.find((w) => w.id === selectedWord.id);
      setSelectedWord(updatedWord || null);
    }
  }, [words, selectedWord]);

  const handleOpenDiscover = useCallback(() => {
    setIsSwipeOpen(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputWord.trim()) {
      const added = await addWord(inputWord.trim());
      if (added) {
        setInputWord("");
      }
    }
  };

  const handleExportPDF = useCallback(() => {
    exportVocabularyToPDF(allWords, user?.email || undefined);
  }, [allWords, user?.email]);

  const activeBottomNavModal = isSwipeOpen
    ? "discover"
    : isLessonOpen
      ? "lesson"
      : isChatOpen
        ? "tutor"
        : null;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 pb-28 sm:pb-32 animate-fade-in">
      <DashboardHeader
        userEmail={user?.email || undefined}
        isSettingsOpen={isSettingsOpen}
        setIsSettingsOpen={setIsSettingsOpen}
        handleExportPDF={handleExportPDF}
        setIsTrashOpen={setIsTrashOpen}
        setIsProfileOpen={setIsProfileOpen}
        setIsShieldGuideOpen={setIsShieldGuideOpen}
        logout={logout}
        streak={streak}
        shields={shields}
        weeklyXP={weeklyXP}
        practiceCount={practiceCount}
        dailyPracticeGoal={dailyPracticeGoal}
        playedAllToday={playedAllToday}
        dailyLessonCompletedToday={dailyLessonCompletedToday}
        setIsStreakModalOpen={setIsStreakModalOpen}
      />

      <WordInput
        inputWord={inputWord}
        setInputWord={setInputWord}
        handleSubmit={handleSubmit}
        loading={loading}
        onOpenVocabBot={hasBackend() && navigator.onLine ? () => setIsVocabBotOpen(true) : undefined}
      />

      <DashboardToolbar
        search={search}
        setSearch={setSearch}
        filter={filter}
        setFilter={setFilter}
        wordsCount={words.length}
        isPlayingAll={isPlayingAll}
        handlePlayAll={handlePlayAll}
        isMultiSelectMode={isMultiSelectMode}
        setIsMultiSelectMode={setIsMultiSelectMode}
        sortBy={sortBy}
        onCycleSort={handleCycleSort}
      />

      {isMultiSelectMode && (
        <BatchActionBar
          selectedCount={selectedWordIds.size}
          totalWords={words.length}
          onSelectAll={handleSelectAll}
          onCancel={clearSelection}
          onDelete={handleBulkDelete}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 min-h-[300px]">
        {initializing ? (
          Array.from({ length: 6 }, (_, i) => <SkeletonWordCard key={i} />)
        ) : sortedWords.length === 0 ? (
          <EmptyVocabularyView
            isDeckEmpty={allWords.length === 0}
            onAddPredefinedWord={addPredefinedWord}
            onClearSearch={() => setSearch("")}
          />
        ) : (
          <AnimatePresence>
            {sortedWords.map((word) => (
              <WordCard
                key={word.id}
                word={word}
                isPlaying={playingWordId === word.id}
                isMultiSelectMode={isMultiSelectMode}
                isSelected={selectedWordIds.has(word.id)}
                onSelect={setSelectedWord}
                onToggleSelect={handleToggleSelect}
                onToggleMastered={toggleMastered}
                onSpeak={handleSpeakWord}
              />
            ))}
          </AnimatePresence>
        )}
      </div>

      <DashboardModals
        selectedWord={selectedWord}
        onCloseSelectedWord={() => setSelectedWord(null)}
        onToggleMastered={toggleMastered}
        onDeleteWord={deleteWord}
        onRecordPractice={recordPractice}
        onUpdateWordDetails={updateWordDetails}
        isChatOpen={isChatOpen}
        onCloseChat={() => setIsChatOpen(false)}
        isProfileOpen={isProfileOpen}
        onCloseProfile={() => setIsProfileOpen(false)}
        isTrashOpen={isTrashOpen}
        onCloseTrash={() => setIsTrashOpen(false)}
        trashWords={trashWords}
        onRestoreWord={restoreWord}
        onHardDeleteWord={hardDeleteWord}
        onBulkRestore={bulkRestore}
        onBulkHardDelete={bulkHardDelete}
        isSwipeOpen={isSwipeOpen}
        onCloseSwipe={() => setIsSwipeOpen(false)}
        onAddPredefinedWord={addPredefinedWord}
        discoveredWords={discoveredWords}
        discoveredSentences={discoveredSentences}
        onRemoveDiscoveredWord={removeDiscoveredWord}
        onRemoveDiscoveredSentence={removeDiscoveredSentence}
        isRefillingWords={isRefillingWords}
        isRefillingSentences={isRefillingSentences}
        isLessonOpen={isLessonOpen}
        onCloseLesson={() => setIsLessonOpen(false)}
        onCompleteDailyLesson={completeDailyLesson}
        isStreakModalOpen={isStreakModalOpen}
        onCloseStreakModal={() => setIsStreakModalOpen(false)}
        streak={streak}
        dailyLessonCompletedToday={dailyLessonCompletedToday}
        practiceCount={practiceCount}
        dailyPracticeGoal={dailyPracticeGoal}
        playedAllToday={playedAllToday}
        isShieldGuideOpen={isShieldGuideOpen}
        onCloseShieldGuide={() => setIsShieldGuideOpen(false)}
        shields={shields}
      />

      <VocabBotModal
        isOpen={isVocabBotOpen}
        onClose={() => setIsVocabBotOpen(false)}
        initialQuery={inputWord}
        onAddWord={async (wordData) => {
          await addPredefinedWord(wordData);
        }}
        existingWords={allWords.map((w) => ({
          english: w.english,
          hanzi: w.hanzi,
          pinyin: w.pinyin,
        }))}
      />

      <BottomNav
        wordsCount={allWords.length}
        onLesson={() => setIsLessonOpen(true)}
        onTutor={() => hasBackend() && navigator.onLine ? setIsChatOpen(true) : toast("AI Tutor needs a PinyinPal server connection.")}
        onDiscover={handleOpenDiscover}
        activeModal={activeBottomNavModal}
        isLessonReady={isLessonReadyToday}
      />
    </div>
  );
};
