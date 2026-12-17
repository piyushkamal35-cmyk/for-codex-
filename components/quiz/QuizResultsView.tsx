import React from 'react';
import { X, Check, RefreshCw } from 'lucide-react';
import { VocabularyWord } from '../../types';
import { QuizQuestion } from '../../hooks/useQuizSession';

interface QuizResultsViewProps {
  correctCount: number;
  totalQuestions: number;
  wrongQuestions: QuizQuestion[];
  questions: QuizQuestion[];
  answers: Record<number, string>;
  words: VocabularyWord[];
  onToggleMastered: (id: string, silent?: boolean) => void;
  onRetryIncorrect: () => void;
  onClose: () => void;
}

export const QuizResultsView: React.FC<QuizResultsViewProps> = ({
  correctCount,
  totalQuestions,
  wrongQuestions,
  questions,
  answers,
  words,
  onToggleMastered,
  onRetryIncorrect,
  onClose,
}) => {
  const wordsById = new Map<string, VocabularyWord>(words.map((word) => [word.id, word]));

  return (
    <div className="text-center py-8 max-h-[80vh] overflow-y-auto scrollbar-hide">
      <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-4 tracking-tight">
        Quiz Complete!
      </h2>
      <p className="text-slate-800 dark:text-slate-100 text-5xl font-semibold mb-6 tracking-tight">
        {correctCount} <span className="text-2xl text-slate-400">/ {totalQuestions}</span>
      </p>
      <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium">
        You got {correctCount} out of {totalQuestions} questions correct.
      </p>

      {wrongQuestions.length > 0 && (
        <div className="mb-8 text-left bg-rose-50/50 dark:bg-rose-900/20 p-5 rounded-2xl border border-rose-100 dark:border-rose-800/30">
          <h3 className="font-bold text-rose-800 dark:text-rose-300 mb-4 flex items-center gap-2">
            <X size={18} /> Words to Review
          </h3>
          <div className="space-y-3">
            {wrongQuestions.map((q) => {
              const qIndex = questions.indexOf(q);
              const userAnswer = answers[qIndex];
              const liveWord = wordsById.get(q.word.id);
              const isMastered = liveWord ? liveWord.mastered : q.word.mastered;

              return (
                <div
                  key={q.word.id}
                  className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 text-xl">
                        {q.word.hanzi}
                      </span>
                      <span className="ml-3 text-sm text-indigo-600 dark:text-indigo-400 font-medium">
                        {q.word.pinyin}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleMastered(q.word.id, true);
                      }}
                      className={`w-9 h-9 rounded-xl transition-all active:scale-90 flex items-center justify-center border ${
                        isMastered
                          ? 'bg-emerald-500 text-white border-emerald-600 dark:bg-emerald-600 dark:border-emerald-500 shadow-sm'
                          : 'bg-slate-50 text-slate-300 border-slate-300 hover:border-emerald-400 dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-500'
                      }`}
                      title={isMastered ? 'Mastered (Click to unselect)' : 'Unmastered (Click to select)'}
                    >
                      {isMastered ? (
                        <Check size={18} className="stroke-[3]" />
                      ) : (
                        <div className="w-4 h-4 rounded border-2 border-slate-300 dark:border-slate-500" />
                      )}
                    </button>
                  </div>
                  <div className="text-sm mt-3 space-y-1.5">
                    <p className="text-slate-500 dark:text-slate-400">
                      Correct:{' '}
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {q.correctAnswer}
                      </span>
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      You chose:{' '}
                      <span className="font-semibold text-rose-600 dark:text-rose-400">
                        {userAnswer}
                      </span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {wrongQuestions.length > 0 && (
          <button
            type="button"
            onClick={onRetryIncorrect}
            className="w-full px-6 py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-semibold transition-all active:scale-95 shadow-sm flex items-center justify-center"
          >
            <RefreshCw size={20} className="mr-2" /> Retry Incorrect Words
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="w-full px-6 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-semibold transition-all active:scale-95 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200"
        >
          Close
        </button>
      </div>
    </div>
  );
};
