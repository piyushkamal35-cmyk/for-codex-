import React from 'react';
import { CheckCircle2, MessageSquareText } from 'lucide-react';

interface LiveTranscriptBadgeProps {
  transcript: string;
  targetHanzi: string;
  targetPinyin: string;
}

export const LiveTranscriptBadge: React.FC<LiveTranscriptBadgeProps> = ({
  transcript,
  targetHanzi,
  targetPinyin,
}) => {
  const isMatch =
    Boolean(targetHanzi) && transcript.toLowerCase().includes(targetHanzi.toLowerCase());

  return (
    <div className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl p-3 shadow-sm text-left">
      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
        <span className="flex items-center gap-1">
          <MessageSquareText size={12} className="text-indigo-400" />
          Live Recognition
        </span>
        <span className="text-[10px] text-slate-500 font-mono">Target: {targetHanzi} ({targetPinyin})</span>
      </div>

      <div className="flex items-center justify-between gap-2 min-h-[28px]">
        <p className="text-base font-bold text-zh text-white tracking-wide">
          {transcript ? (
            <span className={isMatch ? 'text-emerald-400' : 'text-slate-100'}>
              {transcript}
            </span>
          ) : (
            <span className="text-slate-500 italic font-normal text-xs">
              Listening for pronunciation...
            </span>
          )}
        </p>

        {isMatch && (
          <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded-full shrink-0">
            <CheckCircle2 size={12} />
            Matched
          </span>
        )}
      </div>
    </div>
  );
};
