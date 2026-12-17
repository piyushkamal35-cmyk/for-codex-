import React from 'react';
import { Volume2, AlertTriangle, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import { LiveTranscribeResult } from '../types';

interface RealFeedbackBreakdownProps {
  assessment: LiveTranscribeResult;
  targetHanzi: string;
  targetPinyin: string;
}

export const RealFeedbackBreakdown: React.FC<RealFeedbackBreakdownProps> = ({
  assessment,
  targetHanzi,
  targetPinyin,
}) => {
  const isMatch = assessment.matchedHanzi || assessment.rating === 'Good';

  return (
    <div className="flex flex-col gap-2 mt-1 text-xs">
      <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/60 dark:bg-slate-950/70 border border-slate-700/60">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Heard:</span>
          <span className="font-bold text-slate-100 text-xs sm:text-sm truncate">
            {assessment.spokenText || '—'}
            {assessment.heardPinyin && (
              <span className="text-indigo-400 font-normal ml-1 text-xs">({assessment.heardPinyin})</span>
            )}
          </span>
        </div>

        <ArrowRight size={13} className="text-slate-500 shrink-0 mx-1" />

        <div className="flex items-center gap-1.5 shrink-0 text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Target:</span>
          <span className="font-bold text-indigo-300 text-xs sm:text-sm">
            {targetHanzi} <span className="font-normal text-xs text-indigo-400">({targetPinyin})</span>
          </span>
        </div>
      </div>

      <div
        className={`p-3 rounded-xl border flex flex-col gap-2 transition-all ${
          isMatch
            ? 'bg-emerald-950/25 border-emerald-800/40 text-emerald-100'
            : assessment.rating === 'Fair'
            ? 'bg-amber-950/25 border-amber-800/40 text-amber-100'
            : 'bg-rose-950/25 border-rose-800/40 text-rose-100'
        }`}
      >
        {assessment.mistakeDetected && (
          <div className="flex items-start gap-2">
            {isMatch ? (
              <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle
                size={15}
                className={assessment.rating === 'Fair' ? 'text-amber-400 shrink-0 mt-0.5' : 'text-rose-400 shrink-0 mt-0.5'}
              />
            )}
            <p className="font-semibold text-xs leading-snug">
              {assessment.mistakeDetected}
            </p>
          </div>
        )}

        {assessment.tonesAnalysis && (
          <div className="flex items-center gap-1.5 text-[11px] text-slate-300 dark:text-slate-300 pl-5 opacity-90">
            <Sparkles size={11} className="text-amber-400 shrink-0" />
            <span>{assessment.tonesAnalysis}</span>
          </div>
        )}

        {assessment.tip && (
          <div className="pt-2 border-t border-white/10 dark:border-white/5 flex items-start gap-2 text-xs text-slate-300 dark:text-slate-200">
            <Volume2 size={13} className="text-indigo-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-white font-bold">Tip: </strong>
              {assessment.tip}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
