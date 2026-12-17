import React from 'react';
import { QuizMode } from '../../types';
import { SavedQuizState } from '../../hooks/useQuizSession';

interface QuizModeSelectViewProps {
  loadingState: boolean;
  savedQuizState: SavedQuizState | null;
  onResumeSavedQuiz: () => void;
  onDiscardSavedQuiz: () => void;
  onSelectMode: (mode: QuizMode) => void;
}

export const QuizModeSelectView: React.FC<QuizModeSelectViewProps> = ({
  loadingState,
  savedQuizState,
  onResumeSavedQuiz,
  onDiscardSavedQuiz,
  onSelectMode,
}) => {
  const renderBody = () => {
    if (loadingState) {
      return (
        <div className="flex flex-col gap-4 py-8">
          <div className="w-full h-24 bg-slate-100 dark:bg-slate-700 rounded-2xl animate-pulse" />
          <div className="w-full h-14 bg-slate-100 dark:bg-slate-700 rounded-2xl animate-pulse" />
          <div className="w-full h-14 bg-slate-100 dark:bg-slate-700 rounded-2xl animate-pulse" />
        </div>
      );
    }

    if (savedQuizState) {
      return (
        <div className="mb-8 p-6 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800/30 text-left">
          <h3 className="text-lg font-bold text-indigo-800 dark:text-indigo-300 mb-2">
            Resume Quiz
          </h3>
          <p className="text-indigo-600 dark:text-indigo-400 mb-6 text-sm">
            You have an unfinished quiz ({savedQuizState.currentQuestionIndex + 1} of{' '}
            {savedQuizState.questions.length}).
          </p>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={onResumeSavedQuiz}
              className="w-full px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold transition-all active:scale-95 shadow-sm"
            >
              Resume Quiz
            </button>
            <button
              type="button"
              onClick={onDiscardSavedQuiz}
              className="w-full px-6 py-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-2xl font-semibold transition-all active:scale-95 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700"
            >
              Discard & Start New
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium">
          Choose your quiz mode:
        </p>
        <div className="flex flex-col gap-4">
          <button
            type="button"
            onClick={() => onSelectMode(QuizMode.RANDOM)}
            className="w-full px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold transition-all active:scale-95 shadow-sm"
          >
            Random Words
          </button>
          <button
            type="button"
            onClick={() => onSelectMode(QuizMode.UNMASTERED_ONLY)}
            className="w-full px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-semibold transition-all active:scale-95 shadow-sm"
          >
            Only Unmastered Words
          </button>
        </div>
      </>
    );
  };

  return (
    <div className="text-center py-8">
      <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-6 tracking-tight">
        Start a Quiz
      </h2>
      {renderBody()}
    </div>
  );
};
