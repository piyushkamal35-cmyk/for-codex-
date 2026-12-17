import React from 'react';
import { motion } from 'motion/react';
import { Volume2, CheckCircle2 } from 'lucide-react';
import { QuestionItem, QuizOption } from './types';

interface MatchQuestionCardProps {
  currentQuestion: QuestionItem;
  progressPercentage: number;
  optionStatus: 'idle' | 'correct' | 'wrong';
  isPlayingAudio: boolean;
  handleReplayAudio: () => void;
  selectedOptionId: string | null;
  isProcessingOption: boolean;
  handleOptionClick: (option: QuizOption) => void;
}

const getOptionButtonClass = (isCorrect: boolean, isWrong: boolean): string => {
  if (isCorrect) {
    return 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/20 scale-102';
  }
  if (isWrong) {
    return 'bg-rose-500 text-white border-rose-500 shadow-lg shadow-rose-500/20 animate-shake';
  }
  return 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 text-slate-800 dark:text-slate-100 hover:shadow-md';
};

export const MatchQuestionCard: React.FC<MatchQuestionCardProps> = ({
  currentQuestion,
  progressPercentage,
  optionStatus,
  isPlayingAudio,
  handleReplayAudio,
  selectedOptionId,
  isProcessingOption,
  handleOptionClick,
}) => {
  return (
    <motion.div
      key="playing"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col justify-between min-h-0"
    >
      <div className="w-full bg-slate-200 dark:bg-slate-700/80 h-2.5 overflow-hidden rounded-full mb-6">
        <motion.div
          className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercentage}%` }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-lg p-6 sm:p-8 mb-6 text-center relative overflow-hidden">
        <div className="mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-extrabold uppercase tracking-wider border border-indigo-100 dark:border-indigo-900">
            <Volume2 size={14} className={isPlayingAudio ? 'animate-bounce text-indigo-500' : ''} />
            Audio Listening Practice
          </span>
        </div>

        <div className="mb-6">
          <h3 className="text-4xl sm:text-5xl font-black text-slate-800 dark:text-white font-display mb-2 tracking-tight">
            {currentQuestion.word.hanzi}
          </h3>
          {optionStatus !== 'idle' ? (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-lg sm:text-xl font-mono text-indigo-600 dark:text-indigo-400 font-semibold"
            >
              {currentQuestion.word.pinyin}
            </motion.p>
          ) : (
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">
              🎧 Listen & Choose Meaning
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleReplayAudio}
          className={`px-6 py-3.5 rounded-2xl border font-bold text-sm sm:text-base transition-all duration-200 flex items-center justify-center gap-2.5 mx-auto active:scale-95 shadow-sm cursor-pointer
            ${isPlayingAudio
              ? 'bg-indigo-600 text-white border-indigo-600 ring-4 ring-indigo-200 dark:ring-indigo-900/50 scale-102'
              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-indigo-50 hover:border-indigo-300 dark:hover:bg-slate-800'
            }`}
        >
          <Volume2 size={20} className={isPlayingAudio ? 'animate-spin' : 'text-indigo-500'} />
          <span>{isPlayingAudio ? 'Playing Audio...' : '🔊 Replay Audio'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
        {currentQuestion.options.map((option) => {
          const isSelected = option.id === selectedOptionId;
          const isCorrect = optionStatus === 'correct' && isSelected;
          const isWrong = optionStatus === 'wrong' && isSelected;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleOptionClick(option)}
              disabled={isProcessingOption}
              className={`p-4 sm:p-5 rounded-2xl border text-left transition-all duration-200 font-bold text-sm sm:text-base flex items-center justify-between cursor-pointer select-none active:scale-98 ${getOptionButtonClass(isCorrect, isWrong)}`}
            >
              <span className="leading-snug">{option.text}</span>
              {isCorrect && <CheckCircle2 size={20} className="shrink-0 text-white" />}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
};
