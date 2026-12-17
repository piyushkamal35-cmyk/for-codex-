import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Sparkles } from 'lucide-react';

interface QuizStreakBadgeProps {
  streak: number;
  className?: string;
}

interface StreakTierStyles {
  glowClass: string;
  pillClass: string;
  flameClass: string;
}

const getStreakTierStyles = (streak: number): StreakTierStyles => {
  if (streak >= 5) {
    return {
      glowClass: 'bg-linear-to-r from-amber-500/40 via-orange-500/50 to-rose-500/40',
      pillClass:
        'bg-linear-to-r from-amber-500/20 via-orange-500/20 to-rose-500/20 dark:from-amber-950/70 dark:via-orange-950/70 dark:to-rose-950/70 text-orange-600 dark:text-orange-300 border-orange-400/60 dark:border-orange-500/60 shadow-xs',
      flameClass: 'text-orange-500 dark:text-orange-400 fill-orange-500 dark:fill-orange-400 drop-shadow-xs',
    };
  }
  if (streak >= 3) {
    return {
      glowClass: 'bg-amber-400/35',
      pillClass:
        'bg-amber-500/15 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300/80 dark:border-amber-600/60 shadow-xs',
      flameClass: 'text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400',
    };
  }
  if (streak > 0) {
    return {
      glowClass: 'bg-amber-300/20',
      pillClass:
        'bg-amber-500/10 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-700/50',
      flameClass: 'text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400',
    };
  }
  return {
    glowClass: 'bg-amber-300/20',
    pillClass:
      'bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border-slate-200/80 dark:border-slate-700/50',
    flameClass: 'text-slate-400 dark:text-slate-500',
  };
};

export const QuizStreakBadge: React.FC<QuizStreakBadgeProps> = ({
  streak,
  className = '',
}) => {
  const isActive = streak > 0;
  const isHighStreak = streak >= 3;
  const isSuperStreak = streak >= 5;
  const tierStyles = getStreakTierStyles(streak);

  const glowOpacity = isSuperStreak ? [0.45, 0.85, 0.45] : isHighStreak ? [0.3, 0.6, 0.3] : 0.2;

  return (
    <div className={`relative inline-flex items-center select-none ${className}`}>
      <AnimatePresence>
        {isActive && (
          <motion.div
            key="streak-ambient-glow"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: glowOpacity,
              scale: isSuperStreak ? [1, 1.08, 1] : [1, 1.04, 1],
            }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{
              repeat: isHighStreak ? Infinity : 0,
              duration: isSuperStreak ? 1.2 : 1.8,
              ease: 'easeInOut',
            }}
            className={`absolute -inset-0.5 rounded-full blur-xs pointer-events-none ${tierStyles.glowClass}`}
          />
        )}
      </AnimatePresence>

      <motion.div
        layout
        className={`relative z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-colors duration-200 leading-none ${tierStyles.pillClass}`}
      >
        <div className="relative flex items-center justify-center shrink-0">
          <motion.div
            key={`flame-${streak}`}
            initial={isActive ? { scale: 0.7, rotate: -15 } : { scale: 1 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: 'spring',
              stiffness: 500,
              damping: 15,
            }}
            className="flex items-center justify-center"
          >
            <Flame size={14} className={`transition-colors duration-200 ${tierStyles.flameClass}`} />
          </motion.div>

          {isHighStreak && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.2, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 1, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
              className="absolute -top-1.5 -right-1.5 text-amber-400 pointer-events-none"
            >
              <Sparkles size={10} />
            </motion.div>
          )}
        </div>

        <div className="flex items-center gap-1 leading-none">
          <motion.span
            key={`num-${streak}`}
            initial={isActive ? { scale: 1.35 } : { scale: 1 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            className="text-xs font-black tracking-tight leading-none"
          >
            {streak}
          </motion.span>
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-85 leading-none">
            Streak
          </span>
        </div>

        <AnimatePresence>
          {isSuperStreak && (
            <motion.span
              initial={{ opacity: 0, scale: 0.6, x: -2 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.6 }}
              className="ml-0.5 px-1 py-0.5 rounded-full bg-linear-to-r from-orange-500 to-rose-500 text-white text-[8.5px] font-black tracking-wider uppercase leading-none shadow-xs"
            >
              HOT!
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
