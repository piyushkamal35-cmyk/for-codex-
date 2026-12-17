import React from 'react';
import { motion } from 'motion/react';
import { LayoutGrid } from 'lucide-react';
import { PracticeHubProps } from '../types';
import { usePracticeHubData } from '../logic/usePracticeHubData';
import { PracticeHubNav } from './PracticeHubNav';
import { PracticeMasteryHero } from './PracticeMasteryHero';
import { PracticeModeCard } from './PracticeModeCard';
import { PracticeEmptyState } from './PracticeEmptyState';

export const PracticeHubView: React.FC<PracticeHubProps> = ({
  allWords,
  personalBest,
  onSelectMode,
  onBackToDashboard,
}) => {
  const { stats, modes, isModeAvailable, getModeDisabledReason } = usePracticeHubData(
    allWords,
    personalBest
  );

  return (
    <div className="relative min-h-screen w-full bg-[#080d17] text-slate-100 pb-16 px-3 sm:px-4 selection:bg-indigo-500 selection:text-white">
      <div
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-30"
        style={{
          background:
            'radial-gradient(450px circle at 90% 0%, rgba(79, 70, 229, 0.25), transparent 70%), radial-gradient(400px circle at 0% 50%, rgba(13, 148, 136, 0.2), transparent 70%), radial-gradient(450px circle at 75% 100%, rgba(6, 182, 212, 0.18), transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-xl mx-auto w-full">
        <PracticeHubNav onBack={onBackToDashboard} totalWords={allWords.length} />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <PracticeMasteryHero stats={stats} />
        </motion.div>

        {allWords.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.1 }}
          >
            <PracticeEmptyState onBackToDashboard={onBackToDashboard} />
          </motion.div>
        ) : (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between px-1 mb-2">
              <div className="flex items-center gap-2">
                <LayoutGrid size={17} className="text-white fill-white/20" />
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                  Training Modes
                </h2>
              </div>
              <span className="text-xs font-medium text-slate-400">
                3 Interactive Modes
              </span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.08 }}
              className="flex flex-col gap-3.5"
            >
              {modes.map((mode) => (
                <PracticeModeCard
                  key={mode.id}
                  config={mode}
                  isAvailable={isModeAvailable(mode.id)}
                  disabledReason={getModeDisabledReason(mode.id)}
                  onSelect={onSelectMode}
                />
              ))}
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};
