import React from 'react';
import { motion } from 'motion/react';
import { QuizStreakBadge } from './QuizStreakBadge';

interface QuizHeaderProps {
  currentIndex: number;
  totalQuestions: number;
  streak: number;
}

export const QuizHeader: React.FC<QuizHeaderProps> = ({
  currentIndex,
  totalQuestions,
  streak,
}) => {
  const progressPercentage = totalQuestions > 0 ? Math.round(((currentIndex + 1) / totalQuestions) * 100) : 0;

  return (
    <div className="flex flex-col gap-3 mb-6">
      <div className="flex items-center justify-between pr-10">
        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 whitespace-nowrap">
          Question {currentIndex + 1} of {totalQuestions}
        </span>

        <div className="flex items-center justify-end">
          <QuizStreakBadge streak={streak} />
        </div>
      </div>

      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
        <motion.div
          className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercentage}%` }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};
