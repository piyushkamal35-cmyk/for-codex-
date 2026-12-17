import React from 'react';
import { motion } from 'motion/react';
import { Volume2, CheckCircle, X, ArrowRight, Check } from 'lucide-react';
import { QuizQuestion } from '../../hooks/useQuizSession';
import { QuizHeader } from './QuizHeader';

interface QuizActiveQuestionViewProps {
  currentQuestion: QuizQuestion;
  currentQuestionIndex: number;
  totalQuestions: number;
  currentStreak: number;
  selectedOption?: string;
  isAnswered: boolean;
  isPlayingAudio: boolean;
  onSpeak: (text: string) => void;
  onSelectOption: (option: string) => void;
  onPreviousQuestion: () => void;
  onNextQuestion: () => void;
}

const getQuizOptionClass = (
  option: string,
  selectedOption: string | undefined,
  correctAnswer: string,
  isAnswered: boolean
): string => {
  const isSelected = selectedOption === option;
  const isCorrect = option === correctAnswer;

  if (isSelected && isAnswered) {
    return isCorrect
      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-400 dark:text-emerald-200 shadow-sm'
      : 'bg-rose-50 border-rose-500 text-rose-800 dark:bg-rose-900/30 dark:border-rose-400 dark:text-rose-200 shadow-sm';
  }
  if (isSelected) {
    return 'bg-indigo-50 border-indigo-500 text-indigo-800 dark:bg-indigo-900/30 dark:border-indigo-400 dark:text-indigo-200 shadow-sm';
  }
  if (isAnswered && isCorrect) {
    return 'bg-white border-emerald-500 ring-2 ring-emerald-100 text-slate-700 dark:bg-slate-800 dark:border-emerald-400 dark:ring-emerald-900/30 dark:text-slate-200';
  }
  return 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700';
};

export const QuizActiveQuestionView: React.FC<QuizActiveQuestionViewProps> = ({
  currentQuestion,
  currentQuestionIndex,
  totalQuestions,
  currentStreak,
  selectedOption,
  isAnswered,
  isPlayingAudio,
  onSpeak,
  onSelectOption,
  onPreviousQuestion,
  onNextQuestion,
}) => {
  return (
    <div>
      <QuizHeader
        currentIndex={currentQuestionIndex}
        totalQuestions={totalQuestions}
        streak={currentStreak}
      />

      <div className="bg-slate-50 dark:bg-slate-900/50 p-6 sm:p-8 rounded-2xl mb-8 text-center border border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 tracking-wide select-none">
            {currentQuestion.word.pinyin}
          </h2>
          <button
            type="button"
            onClick={() => onSpeak(currentQuestion.word.hanzi || currentQuestion.word.pinyin)}
            className={`relative p-2.5 sm:p-3 rounded-2xl transition-all active:scale-90 shadow-xs flex items-center justify-center border shrink-0
              ${isPlayingAudio
                ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border-indigo-300 dark:border-indigo-600 shadow-md shadow-indigo-500/25 ring-2 ring-indigo-400/30'
                : 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-400 dark:hover:bg-indigo-900/50 border-indigo-100 dark:border-indigo-800/40'}`}
            title="Listen to pronunciation"
            aria-label="Listen to pronunciation"
          >
            {isPlayingAudio && (
              <>
                <motion.span
                  initial={{ scale: 0.8, opacity: 0.8 }}
                  animate={{ scale: [1, 1.6, 2], opacity: [0.7, 0.3, 0] }}
                  transition={{ repeat: Infinity, duration: 1.1, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-2xl bg-indigo-400/35 dark:bg-indigo-500/35 pointer-events-none"
                />
                <motion.span
                  initial={{ scale: 0.8, opacity: 0.8 }}
                  animate={{ scale: [1, 1.4, 1.7], opacity: [0.6, 0.2, 0] }}
                  transition={{ repeat: Infinity, duration: 1.1, ease: 'easeOut', delay: 0.3 }}
                  className="absolute inset-0 rounded-2xl bg-indigo-400/25 dark:bg-indigo-500/25 pointer-events-none"
                />
              </>
            )}

            <motion.div
              animate={
                isPlayingAudio
                  ? {
                      scale: [1, 1.22, 0.95, 1.2, 1],
                      rotate: [0, -6, 6, -4, 4, 0],
                    }
                  : { scale: 1, rotate: 0 }
              }
              transition={{ repeat: Infinity, duration: 0.85, ease: 'easeInOut' }}
              className="relative z-10 flex items-center justify-center"
            >
              <Volume2 size={24} strokeWidth={isPlayingAudio ? 2.5 : 2.0} className={isPlayingAudio ? 'drop-shadow-sm' : ''} />
            </motion.div>
          </button>
        </div>

        {isAnswered && (
          <p className="text-2xl sm:text-3xl font-medium text-slate-500 dark:text-slate-400 mt-3 animate-fade-in">
            {currentQuestion.word.hanzi}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 mb-8">
        {currentQuestion.options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onSelectOption(option)}
            disabled={isAnswered}
            className={`w-full text-left px-6 py-4 rounded-2xl border transition-all duration-200 font-medium ${getQuizOptionClass(
              option,
              selectedOption,
              currentQuestion.correctAnswer,
              isAnswered
            )} ${isAnswered ? 'cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <div className="flex items-center justify-between">
              <span>{option}</span>
              {isAnswered && option === currentQuestion.correctAnswer && (
                <CheckCircle size={20} className="text-emerald-500 dark:text-emerald-400 fill-emerald-100 dark:fill-emerald-900/20" />
              )}
              {isAnswered && selectedOption === option && selectedOption !== currentQuestion.correctAnswer && (
                <X size={20} className="text-rose-500 dark:text-rose-400" />
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="flex justify-between items-center">
        <button
          type="button"
          onClick={onPreviousQuestion}
          disabled={currentQuestionIndex === 0}
          className={`px-5 py-3 rounded-2xl font-semibold transition-all active:scale-95 flex items-center
            ${currentQuestionIndex === 0
              ? 'opacity-0 pointer-events-none'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200'}
          `}
        >
          ← Back
        </button>

        {isAnswered && (
          <button
            type="button"
            onClick={onNextQuestion}
            className="px-6 py-3 rounded-2xl font-semibold transition-all active:scale-95 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm flex items-center"
          >
            {currentQuestionIndex < totalQuestions - 1 ? (
              <>Next <ArrowRight size={18} className="ml-2" /></>
            ) : (
              <><Check size={18} className="mr-2" /> Finish</>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
