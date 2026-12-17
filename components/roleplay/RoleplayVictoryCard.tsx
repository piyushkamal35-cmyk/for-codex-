import React, { useState } from 'react';
import { motion } from 'motion/react';
import { RoleplayEvaluation, RoleplayScenario } from '../../types/roleplay';
import { Star, Sparkles, Plus, Check, RefreshCw, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

interface RoleplayVictoryCardProps {
  scenario: RoleplayScenario;
  evaluation: RoleplayEvaluation;
  onPlayAgain: () => void;
  onClose: () => void;
  onAddWordToDeck?: (word: { hanzi: string; pinyin: string; english: string }) => void;
}

export const RoleplayVictoryCard: React.FC<RoleplayVictoryCardProps> = ({
  scenario,
  evaluation,
  onPlayAgain,
  onClose,
  onAddWordToDeck,
}) => {
  const [addedWords, setAddedWords] = useState<Set<string>>(new Set());

  const handleAdd = (word: { hanzi: string; pinyin: string; english: string }) => {
    if (!onAddWordToDeck) return;
    onAddWordToDeck(word);
    setAddedWords((prev) => new Set<string>(prev).add(word.hanzi));
    toast.success(`Added "${word.hanzi}" to your deck!`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg mx-auto border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 text-center animate-fade-in"
    >
      <div className="space-y-3">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center mx-auto shadow-xl shadow-amber-500/20 text-3xl animate-bounce">
          🏆
        </div>

        <div className="flex items-center justify-center gap-1 text-amber-400">
          {[1, 2, 3].map((star) => (
            <Star
              key={star}
              size={28}
              className={star <= (evaluation.stars || 3) ? 'fill-amber-400 text-amber-400 animate-scale-in' : 'text-slate-300 dark:text-slate-700'}
            />
          ))}
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display">
          Mission Accomplished!
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
          You successfully navigated the <span className="font-bold text-slate-800 dark:text-slate-200">"{scenario.title}"</span> scenario!
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/50">
          <div className="text-[10px] uppercase font-extrabold text-indigo-600 dark:text-indigo-400 tracking-wider">
            XP Earned
          </div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-300 mt-0.5">
            +{evaluation.xpEarned || 50} XP
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-900/50">
          <div className="text-[10px] uppercase font-extrabold text-emerald-600 dark:text-emerald-400 tracking-wider">
            Fluency Score
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-300 mt-0.5">
            {evaluation.fluencyScore || 90}%
          </div>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-left space-y-2 text-xs">
        <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <Sparkles size={14} className="text-amber-500" /> Tutor Evaluation
        </div>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
          {evaluation.feedback}
        </p>
      </div>

      {scenario.targetVocab && scenario.targetVocab.length > 0 && (
        <div className="text-left space-y-2">
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Key Words Practiced:
          </div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto no-scrollbar">
            {scenario.targetVocab.map((w) => (
              <div
                key={w.hanzi}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs"
              >
                <div>
                  <span className="font-bold font-serif mr-2">{w.hanzi}</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-medium mr-2">{w.pinyin}</span>
                  <span className="text-slate-500 text-[11px]">{w.english}</span>
                </div>

                {onAddWordToDeck && (
                  <button
                    type="button"
                    onClick={() => handleAdd(w)}
                    disabled={addedWords.has(w.hanzi)}
                    className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      addedWords.has(w.hanzi)
                        ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400'
                        : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/80 dark:text-indigo-300'
                    }`}
                  >
                    {addedWords.has(w.hanzi) ? <Check size={12} /> : <Plus size={12} />}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onPlayAgain}
          className="flex-1 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw size={14} /> Choose Another
        </button>

        <button
          type="button"
          onClick={onClose}
          className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold text-xs text-white shadow-lg shadow-indigo-500/20 transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Done</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </motion.div>
  );
};
