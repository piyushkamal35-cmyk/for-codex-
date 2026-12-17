import React from 'react';
import { X, BrainCircuit } from 'lucide-react';
import { VocabularyWord } from '../../../types';
import { FlashcardFilterMode } from '../types';
import { useFlashcardGameSession } from '../logic/useFlashcardGameSession';
import { FlashcardDrillCard } from './FlashcardDrillCard';
import { FlashcardResultsView } from './FlashcardResultsView';

interface FlashcardActiveDrillViewProps {
  words: VocabularyWord[];
  mode: FlashcardFilterMode;
  onBack: () => void;
  onChangeDeck: () => void;
  toggleMastered: (id: string, silent?: boolean) => Promise<void>;
  addXP: (amount: number, reason: string) => Promise<void>;
}

export const FlashcardActiveDrillView: React.FC<FlashcardActiveDrillViewProps> = ({
  words,
  mode,
  onBack,
  onChangeDeck,
  toggleMastered,
  addXP,
}) => {
  const {
    deck,
    currentIndex,
    currentWord,
    swipedMastered,
    swipedUnmastered,
    isCompleted,
    isPlayingAudio,
    dragOffset,
    controls,
    handleDrag,
    handleDragEnd,
    handlePronunciation,
    replayUnmastered,
    restartFullDeck,
  } = useFlashcardGameSession({
    allWords: words,
    mode,
    toggleMastered,
    addXP,
  });

  const progressPercent = deck.length > 0 ? Math.round((currentIndex / deck.length) * 100) : 0;

  return (
    <div className="w-full">
      <nav className="flex items-center justify-end py-3 mb-4 sticky top-0 z-30 backdrop-blur-md bg-slate-950/40 -mx-1 px-1 sm:mx-0 sm:px-0">
        <button
          onClick={onChangeDeck}
          type="button"
          aria-label="Exit Flashcard"
          title="Close"
          className="w-10 h-10 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/70 shadow-md flex items-center justify-center transition-all active:scale-95 cursor-pointer"
        >
          <X size={18} />
        </button>
      </nav>

      {!isCompleted && deck.length > 0 && (
        <div className="w-full bg-slate-200/80 dark:bg-slate-700/60 h-1.5 rounded-full overflow-hidden mb-4 shadow-inner">
          <div
            className="bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-500 h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}

      {isCompleted ? (
        <FlashcardResultsView
          deckLength={deck.length}
          swipedMastered={swipedMastered}
          swipedUnmastered={swipedUnmastered}
          onReplayUnmastered={replayUnmastered}
          onPlayFullDeckAgain={restartFullDeck}
          onBack={onBack}
        />
      ) : deck.length === 0 ? (
        <div className="flex-1 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm p-8 flex flex-col items-center justify-center text-center">
          <BrainCircuit size={48} className="text-indigo-400 mb-4" />
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">No Words Found</h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-6">
            There are no words matching the {mode} category right now.
          </p>
          <button
            onClick={onChangeDeck}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-sm"
          >
            Choose Another Deck
          </button>
        </div>
      ) : currentWord ? (
        <div className="flex-1 flex flex-col items-center justify-center min-h-0 relative select-none w-full py-2">
          <FlashcardDrillCard
            currentWord={currentWord}
            itemsCount={currentIndex + 1}
            totalCount={deck.length}
            dragOffset={dragOffset}
            controls={controls}
            isPlayingAudio={isPlayingAudio}
            onDrag={handleDrag}
            onDragEnd={handleDragEnd}
            onPlayPronunciation={handlePronunciation}
          />
        </div>
      ) : null}
    </div>
  );
};
