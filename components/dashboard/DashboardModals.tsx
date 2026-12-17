import React from "react";
import { VocabularyWord } from "../../types";
import { DiscoverItem, WordSwipeModalProps } from "../discover/types";
import { FlashcardModal } from "../FlashcardModal";
import { ChatModal } from "../ChatModal";
import { TrashModal } from "../TrashModal";
import { ProfileModal } from "../ProfileModal";
import { WordSwipeModal } from "../WordSwipeModal";
import { ShieldGuideModal } from "../ShieldGuideModal";
import { StreakModal } from "../StreakModal";
import { DailyLessonModal } from "../DailyLessonModal";

interface DashboardModalsProps {
  selectedWord: VocabularyWord | null;
  onCloseSelectedWord: () => void;
  onToggleMastered: (id: string) => void;
  onDeleteWord: (id: string) => void;
  onRecordPractice: (id: string, success: boolean) => void;
  onUpdateWordDetails: (id: string, updates: Partial<VocabularyWord>) => void;
  isChatOpen: boolean;
  onCloseChat: () => void;
  isProfileOpen: boolean;
  onCloseProfile: () => void;
  isTrashOpen: boolean;
  onCloseTrash: () => void;
  trashWords: VocabularyWord[];
  onRestoreWord: (id: string) => void;
  onHardDeleteWord: (id: string) => void;
  onBulkRestore: (ids: string[]) => void;
  onBulkHardDelete: (ids: string[]) => void;
  isSwipeOpen: boolean;
  onCloseSwipe: () => void;
  onAddPredefinedWord: WordSwipeModalProps["addPredefinedWord"];
  discoveredWords: DiscoverItem[];
  discoveredSentences: DiscoverItem[];
  onRemoveDiscoveredWord: (id: string, hanziFallback?: string) => Promise<void>;
  onRemoveDiscoveredSentence: (id: string, hanziFallback?: string) => Promise<void>;
  isRefillingWords: boolean;
  isRefillingSentences: boolean;
  isLessonOpen: boolean;
  onCloseLesson: () => void;
  onCompleteDailyLesson: () => void;
  isStreakModalOpen: boolean;
  onCloseStreakModal: () => void;
  streak: number;
  dailyLessonCompletedToday: boolean;
  practiceCount: number;
  dailyPracticeGoal: number;
  playedAllToday: boolean;
  isShieldGuideOpen: boolean;
  onCloseShieldGuide: () => void;
  shields: number;
}

export const DashboardModals: React.FC<DashboardModalsProps> = ({
  selectedWord,
  onCloseSelectedWord,
  onToggleMastered,
  onDeleteWord,
  onRecordPractice,
  onUpdateWordDetails,
  isChatOpen,
  onCloseChat,
  isProfileOpen,
  onCloseProfile,
  isTrashOpen,
  onCloseTrash,
  trashWords,
  onRestoreWord,
  onHardDeleteWord,
  onBulkRestore,
  onBulkHardDelete,
  isSwipeOpen,
  onCloseSwipe,
  onAddPredefinedWord,
  discoveredWords,
  discoveredSentences,
  onRemoveDiscoveredWord,
  onRemoveDiscoveredSentence,
  isRefillingWords,
  isRefillingSentences,
  isLessonOpen,
  onCloseLesson,
  onCompleteDailyLesson,
  isStreakModalOpen,
  onCloseStreakModal,
  streak,
  dailyLessonCompletedToday,
  practiceCount,
  dailyPracticeGoal,
  playedAllToday,
  isShieldGuideOpen,
  onCloseShieldGuide,
  shields,
}) => {
  return (
    <>
      {selectedWord && (
        <FlashcardModal
          word={selectedWord}
          onClose={onCloseSelectedWord}
          onToggleMastered={onToggleMastered}
          onDelete={onDeleteWord}
          onPractice={onRecordPractice}
          onUpdateWord={onUpdateWordDetails}
        />
      )}

      {isChatOpen && <ChatModal onClose={onCloseChat} />}

      {isProfileOpen && <ProfileModal onClose={onCloseProfile} />}

      {isTrashOpen && (
        <TrashModal
          trashWords={trashWords}
          onClose={onCloseTrash}
          onRestoreWord={onRestoreWord}
          onPermanentDelete={onHardDeleteWord}
          onBulkRestore={onBulkRestore}
          onBulkHardDelete={onBulkHardDelete}
        />
      )}

      {isSwipeOpen && (
        <WordSwipeModal
          onClose={onCloseSwipe}
          addPredefinedWord={onAddPredefinedWord}
          discoveredWords={discoveredWords}
          discoveredSentences={discoveredSentences}
          removeDiscoveredWord={onRemoveDiscoveredWord}
          removeDiscoveredSentence={onRemoveDiscoveredSentence}
          isRefillingWords={isRefillingWords}
          isRefillingSentences={isRefillingSentences}
        />
      )}

      {isLessonOpen && (
        <DailyLessonModal
          onClose={onCloseLesson}
          completeDailyLesson={onCompleteDailyLesson}
        />
      )}

      {isStreakModalOpen && (
        <StreakModal
          onClose={onCloseStreakModal}
          streak={streak}
          dailyLessonCompletedToday={dailyLessonCompletedToday}
          practiceCount={practiceCount}
          dailyPracticeGoal={dailyPracticeGoal}
          playedAllToday={playedAllToday}
        />
      )}

      {isShieldGuideOpen && (
        <ShieldGuideModal
          onClose={onCloseShieldGuide}
          shields={shields}
          streak={streak}
        />
      )}
    </>
  );
};
