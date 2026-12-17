import React, { useState } from 'react';
import { motion } from 'motion/react';
import { RoleplayScenario } from '../../types/roleplay';
import { ROLEPLAY_SCENARIOS } from '../../data/roleplayScenarios';
import { Sparkles, ChevronRight, Target, BookOpen } from 'lucide-react';

interface RoleplayScenarioPickerProps {
  onSelectScenario: (scenario: RoleplayScenario) => void;
}

const CATEGORIES = ['All', 'Dining', 'Travel', 'Shopping'] as const;

export const RoleplayScenarioPicker: React.FC<RoleplayScenarioPickerProps> = ({
  onSelectScenario,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const filteredScenarios =
    selectedCategory === 'All'
      ? ROLEPLAY_SCENARIOS
      : ROLEPLAY_SCENARIOS.filter((s) => s.category === selectedCategory);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center max-w-lg mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60">
          <Sparkles size={12} className="animate-spin" /> Real-Life AI Roleplay
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display">
          Choose Your Immersion Scenario
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Step into authentic conversational situations. Chat with native AI characters, accomplish your mission, and master spoken Chinese.
        </p>
      </div>

      <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredScenarios.map((scenario) => (
          <motion.button
            key={scenario.id}
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectScenario(scenario)}
            className="w-full text-left group relative bg-white dark:bg-slate-900/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-indigo-400 dark:hover:border-indigo-500/60 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-3 w-full">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform">
                    {scenario.emoji}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors flex items-center gap-1.5">
                      {scenario.title}
                    </h3>
                    <div className="text-xs font-serif text-slate-400 dark:text-slate-500 font-medium">
                      {scenario.chineseTitle}
                    </div>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border uppercase tracking-wider ${scenario.levelColor}`}>
                  {scenario.level}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                {scenario.description}
              </p>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  <span className="text-sm">{scenario.characterAvatar}</span>
                  <span>{scenario.characterName}</span>
                  <span className="text-slate-400 text-[10px]">({scenario.characterRole})</span>
                </div>
                <div className="flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <Target size={13} className="text-rose-500 shrink-0 mt-0.5" />
                  <span className="line-clamp-1 font-medium">{scenario.objective}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 mr-1 flex items-center gap-1">
                  <BookOpen size={10} /> Vocab:
                </span>
                {scenario.targetVocab.slice(0, 3).map((v) => (
                  <span
                    key={v.hanzi}
                    className="px-2 py-0.5 rounded-md bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 text-[10px] font-medium border border-indigo-100 dark:border-indigo-900/50"
                  >
                    {v.hanzi} ({v.pinyin})
                  </span>
                ))}
              </div>
            </div>

            <div className="w-full mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-1 transition-transform">
              <span>Start Roleplay</span>
              <ChevronRight size={16} />
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
