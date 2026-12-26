import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, Mic, Square, Award, AlertCircle, Sparkles, RotateCcw } from 'lucide-react';
import { LiveTranscribeResult, LiveTranscribeSectionProps } from '../types';
import { useLiveTranscribeSession } from '../logic/useLiveTranscribeSession';
import { LiveWaveformIndicator } from './LiveWaveformIndicator';
import { LiveTranscriptBadge } from './LiveTranscriptBadge';
import { RealFeedbackBreakdown } from './RealFeedbackBreakdown';
import { MicPermissionBanner } from './MicPermissionBanner';
import { supportsLiveSocket } from '../../../utils/apiUrl';

const RATING_STYLES: Record<
  LiveTranscribeResult['rating'],
  { card: string; icon: string; title: string }
> = {
  Good: {
    card: 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200/90 dark:border-emerald-800/40',
    icon: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
    title: 'text-emerald-700 dark:text-emerald-400',
  },
  Fair: {
    card: 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200/90 dark:border-amber-800/40',
    icon: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
    title: 'text-amber-700 dark:text-amber-400',
  },
  Poor: {
    card: 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-200/90 dark:border-rose-800/40',
    icon: 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400',
    title: 'text-rose-700 dark:text-rose-400',
  },
};

export const LiveTranscribeSection: React.FC<LiveTranscribeSectionProps> = ({
  isPlayingAudio,
  onPlayAudio,
  targetHanzi,
  targetPinyin,
  english,
  wordId,
  isMastered,
  onPractice,
}) => {
  const {
    state,
    errorMessage,
    volumeLevel,
    liveTranscript,
    assessmentResult,
    startLiveTranscribe,
    stopLiveTranscribe,
    clearError,
  } = useLiveTranscribeSession({
    targetHanzi,
    targetPinyin,
    english,
    wordId,
    isMastered,
    onPractice,
  });

  const isRecording = state === 'listening' || state === 'connecting';
  const ratingStyle = assessmentResult ? RATING_STYLES[assessmentResult.rating] : null;

  return (
    <div className="flex flex-col gap-3 pt-2">
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={onPlayAudio}
          className={`relative flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl font-bold text-sm transition-all active:scale-95 border ${
            isPlayingAudio
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/30'
              : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200/90 dark:border-slate-700 shadow-xs'
          }`}
        >
          {isPlayingAudio && (
            <motion.span
              initial={{ scale: 0.8, opacity: 0.8 }}
              animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
              transition={{ repeat: Infinity, duration: 1.1, ease: 'easeOut' }}
              className="absolute inset-0 rounded-2xl bg-indigo-400/30 pointer-events-none"
            />
          )}
          <Volume2 size={18} className={isPlayingAudio ? 'animate-bounce' : 'text-indigo-500'} />
          <span>{isPlayingAudio ? 'Playing...' : 'Listen'}</span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            if (isRecording) {
              stopLiveTranscribe();
            } else {
              startLiveTranscribe();
            }
          }}
          disabled={state === 'assessing'}
          className={`relative flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl font-bold text-sm text-white transition-all active:scale-95 shadow-md overflow-hidden ${
            isRecording
              ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/30 animate-pulse'
              : 'bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-indigo-600/30'
          }`}
        >
          {isRecording ? (
            <>
              <Square size={16} className="fill-white" />
              <span>Stop & Grade</span>
            </>
          ) : (
            <>
              <Mic size={18} />
              <span>Speak</span>
              {supportsLiveSocket() && <span className="hidden sm:inline-flex items-center gap-0.5 text-[9px] uppercase tracking-wider font-extrabold bg-white/20 px-1.5 py-0.5 rounded-full ml-1">
                <Sparkles size={8} /> Live
              </span>}
            </>
          )}
        </button>
      </div>

      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-col gap-2 overflow-hidden"
          >
            <LiveWaveformIndicator
              volumeLevel={volumeLevel}
              isListening={state === 'listening'}
            />
            {supportsLiveSocket() ? <LiveTranscriptBadge
              transcript={liveTranscript}
              targetHanzi={targetHanzi}
              targetPinyin={targetPinyin}
            /> : <p className="text-xs text-center">Tap Stop &amp; Grade to send your recording for feedback.</p>}
          </motion.div>
        )}
      </AnimatePresence>

      {state === 'assessing' && (
        <div className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700 animate-pulse">
          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mb-2" />
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Checking your pronunciation and tones…
          </p>
        </div>
      )}

      {state === 'error' && (
        <MicPermissionBanner
          errorMessage={errorMessage}
          onRetry={startLiveTranscribe}
          onDismiss={clearError}
        />
      )}

      {assessmentResult && ratingStyle && state !== 'assessing' && !isRecording && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-3.5 rounded-2xl border transition-all text-left shadow-xs ${ratingStyle.card}`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg ${ratingStyle.icon}`}>
                {assessmentResult.rating === 'Good' ? <Award size={18} /> : <AlertCircle size={18} />}
              </div>
              <div className="flex items-center gap-2">
                <h4 className={`font-bold text-sm leading-none ${ratingStyle.title}`}>
                  {assessmentResult.rating}
                </h4>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {assessmentResult.score}%
                </span>
              </div>
            </div>

            <button
              onClick={startLiveTranscribe}
              className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 hover:underline px-2 py-1 rounded-lg transition-colors"
            >
              <RotateCcw size={12} />
              Try again
            </button>
          </div>

          <RealFeedbackBreakdown
            assessment={assessmentResult}
            targetHanzi={targetHanzi}
            targetPinyin={targetPinyin}
          />
        </motion.div>
      )}
    </div>
  );
};
