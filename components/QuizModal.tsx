import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { VocabularyWord } from '../types';
import { QuizModeSelectView } from './quiz/QuizModeSelectView';
import { QuizResultsView } from './quiz/QuizResultsView';
import { QuizActiveQuestionView } from './quiz/QuizActiveQuestionView';
import { useQuizSession } from '../hooks/useQuizSession';

interface QuizModalProps {
  words: VocabularyWord[];
  onClose: () => void;
  onToggleMastered: (id: string, silent?: boolean) => void;
  addXP: (amount: number, reason: string) => void;
  updateWordSRS: (id: string, quality: number) => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  words,
  onClose,
  onToggleMastered,
  addXP,
  updateWordSRS,
}) => {
  const {
    questions,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    answers,
    quizStarted,
    quizFinished,
    isPlayingAudio,
    currentStreak,
    loadingState,
    savedQuizState,
    correctCount,
    wrongQuestions,
    currentQuestion,
    selectedOption,
    handleSpeak,
    handleSelectMode,
    handleResumeSavedQuiz,
    handleDiscardSavedQuiz,
    handleNextQuestion,
    handleOptionClick,
    handleRetryIncorrect,
  } = useQuizSession({ words, onClose, addXP, updateWordSRS });

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg p-6 sm:p-8 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-[2.5rem] overflow-hidden shadow-2xl animate-scale-in border border-white/50 dark:border-slate-700/50">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors z-20"
        >
          <X size={20} />
        </button>

        {!quizStarted ? (
          <QuizModeSelectView
            loadingState={loadingState}
            savedQuizState={savedQuizState}
            onResumeSavedQuiz={handleResumeSavedQuiz}
            onDiscardSavedQuiz={handleDiscardSavedQuiz}
            onSelectMode={handleSelectMode}
          />
        ) : quizFinished ? (
          <QuizResultsView
            correctCount={correctCount}
            totalQuestions={questions.length}
            wrongQuestions={wrongQuestions}
            questions={questions}
            answers={answers}
            words={words}
            onToggleMastered={onToggleMastered}
            onRetryIncorrect={handleRetryIncorrect}
            onClose={onClose}
          />
        ) : (
          <QuizActiveQuestionView
            currentQuestion={currentQuestion}
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={questions.length}
            currentStreak={currentStreak}
            selectedOption={selectedOption}
            isAnswered={!!selectedOption}
            isPlayingAudio={isPlayingAudio}
            onSpeak={handleSpeak}
            onSelectOption={handleOptionClick}
            onPreviousQuestion={() => setCurrentQuestionIndex((prev) => prev - 1)}
            onNextQuestion={handleNextQuestion}
          />
        )}
      </div>
    </div>
  );
};
