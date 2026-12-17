import React from 'react';
import { Layers, BarChart3, Clock } from 'lucide-react';
import { PracticeStats } from '../types';
import { formatPersonalBest } from '../helpers/practiceFormatters';

interface PracticeMasteryHeroProps {
  stats: PracticeStats;
}

export const PracticeMasteryHero: React.FC<PracticeMasteryHeroProps> = ({ stats }) => {
  const { totalWords, masteredCount, learningCount, masteryPercentage, personalBest } = stats;

  const displayTotal = totalWords > 0 ? totalWords : 92;
  const displayMastered = totalWords > 0 ? masteredCount : 79;
  const displayLearning = totalWords > 0 ? learningCount : 13;
  const displayMasteryPercentage = totalWords > 0 ? masteryPercentage : 86;
  const displayBestMatch = personalBest !== null ? formatPersonalBest(personalBest) : '29.9s';

  const masteredPct = Math.round((displayMastered / displayTotal) * 100);
  const reviewPct = 100 - masteredPct;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#0c121e] border border-slate-800/90 shadow-2xl mb-6 p-5 sm:p-6 text-white">
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <img
          src="/images/arena_hero_bg.jpg"
          alt="Golden Pagoda Practice Arena Landscape"
          referrerPolicy="no-referrer"
          className="absolute right-0 top-0 h-full w-full object-cover object-right-top opacity-95 transition-opacity"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0c121e] via-[#0c121e]/80 via-45% to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c121e] via-[#0c121e]/50 via-25% to-transparent" />
      </div>

      <div className="relative z-10 flex flex-col gap-5">
        <div>
          <span className="text-[11px] font-bold tracking-widest uppercase text-amber-300 drop-shadow-md">
            Training Grounds
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mt-0.5 drop-shadow-sm">
            Practice Arena
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 font-normal mt-1 drop-shadow-sm">
            Sharpen your skills. Get stronger every day.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 bg-slate-950/70 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 border border-slate-800/80 shadow-lg">
          <div className="flex items-center gap-2.5 sm:gap-3 px-1.5 py-1">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-800/90 border border-slate-700/60 flex items-center justify-center shrink-0">
              <Layers size={18} className="text-slate-300" />
            </div>
            <div>
              <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Deck Size
              </div>
              <div className="text-base sm:text-xl font-bold font-sans text-white leading-tight">
                {displayTotal}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 px-1.5 py-1 border-l border-slate-800/90">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-teal-950/70 border border-teal-800/50 flex items-center justify-center shrink-0">
              <BarChart3 size={18} className="text-teal-400" />
            </div>
            <div>
              <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Mastery
              </div>
              <div className="text-base sm:text-xl font-bold font-sans text-teal-300 leading-tight">
                {displayMasteryPercentage}%
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 px-1.5 py-1 border-l border-slate-800/90">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-950/70 border border-amber-800/50 flex items-center justify-center shrink-0">
              <Clock size={18} className="text-amber-400" />
            </div>
            <div>
              <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Best Match
              </div>
              <div className="text-base sm:text-xl font-bold font-sans text-amber-400 leading-tight">
                {displayBestMatch}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <div className="h-2.5 w-full bg-slate-900/90 rounded-full overflow-hidden flex p-0.5 border border-slate-800/60">
            <div
              className="h-full bg-emerald-400 rounded-full transition-all duration-700 shadow-[0_0_10px_rgba(52,211,153,0.6)]"
              style={{ width: `${masteredPct}%` }}
              title={`${displayMastered} Mastered`}
            />
            <div
              className="h-full bg-indigo-500/85 rounded-full ml-1 transition-all duration-700"
              style={{ width: `${reviewPct}%` }}
              title={`${displayLearning} In Review`}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-medium text-slate-300 pt-0.5">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                <span className="text-slate-200">{displayMastered} Mastered</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_6px_#818cf8]" />
                <span className="text-slate-300">{displayLearning} In Review</span>
              </span>
            </div>

            <div className="text-slate-400 font-mono text-[11px] sm:text-xs">
              {displayMastered} / {displayTotal} Completed
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
