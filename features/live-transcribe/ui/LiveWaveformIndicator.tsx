import React from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface LiveWaveformIndicatorProps {
  volumeLevel: number;
  isListening: boolean;
}

const WAVEFORM_BARS = [0.35, 0.65, 0.9, 1.0, 0.85, 0.55, 0.3];

export const LiveWaveformIndicator: React.FC<LiveWaveformIndicatorProps> = ({
  volumeLevel,
  isListening,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-3 bg-gradient-to-b from-indigo-950/40 to-slate-900/60 rounded-2xl border border-indigo-500/30 backdrop-blur-sm shadow-inner w-full">
      <div className="flex items-center gap-1.5 mb-2">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1">
          <Sparkles size={11} className="text-amber-400" />
          Gemini 3.5 Live Transcribe
        </span>
      </div>

      <div className="flex items-center justify-center gap-1.5 h-10 w-full px-4">
        {WAVEFORM_BARS.map((weight, i) => {
          const heightMultiplier = isListening ? Math.max(0.15, volumeLevel * weight) : 0.15;
          const heightPercent = Math.round(heightMultiplier * 100);

          return (
            <motion.div
              key={i}
              className="w-1.5 rounded-full bg-gradient-to-t from-indigo-500 via-violet-400 to-emerald-400"
              animate={{
                height: `${Math.max(12, Math.min(100, heightPercent))}%`,
                opacity: isListening ? 0.9 : 0.3,
              }}
              transition={{
                duration: 0.08,
                ease: 'easeOut',
              }}
            />
          );
        })}
      </div>

      <p className="text-[11px] font-medium text-slate-300 mt-1">
        {isListening ? 'Speak Chinese now... Live transcribing' : 'Initializing stream...'}
      </p>
    </div>
  );
};
