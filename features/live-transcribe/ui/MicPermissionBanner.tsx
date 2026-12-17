import React from 'react';
import { MicOff, RotateCcw, X, HelpCircle } from 'lucide-react';

interface MicPermissionBannerProps {
  errorMessage?: string | null;
  onRetry: () => void;
  onDismiss: () => void;
}

export const MicPermissionBanner: React.FC<MicPermissionBannerProps> = ({
  errorMessage,
  onRetry,
  onDismiss,
}) => {
  const lowerMsg = errorMessage?.toLowerCase() ?? '';
  const isDenied =
    !lowerMsg ||
    lowerMsg.includes('permission') ||
    lowerMsg.includes('denied') ||
    lowerMsg.includes('notallowed');

  return (
    <div className="flex flex-col p-4 rounded-2xl bg-gradient-to-b from-amber-950/40 to-slate-900/80 border border-amber-500/30 text-left shadow-lg animate-fade-in">
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
            <MicOff size={20} />
          </div>
          <div>
            <h4 className="font-bold text-sm text-amber-200 leading-tight">
              {isDenied ? 'Microphone Permission Needed' : 'Microphone Notice'}
            </h4>
            <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
              {isDenied
                ? 'Gemini 3.5 Transcribe Live needs your mic to evaluate tones and pronunciation.'
                : errorMessage || 'Audio input could not be opened.'}
            </p>
          </div>
        </div>

        <button
          onClick={onDismiss}
          className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition-colors"
          title="Dismiss"
        >
          <X size={16} />
        </button>
      </div>

      <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800 text-[11px] text-slate-300 space-y-1.5 mb-3">
        <p className="font-semibold text-amber-300/90 flex items-center gap-1.5">
          <HelpCircle size={13} />
          Quick Fix Steps:
        </p>
        <ol className="list-decimal list-inside space-y-0.5 text-slate-400 pl-1">
          <li>Tap the button below to prompt microphone permission.</li>
          <li>If blocked, tap the lock/tune icon near your browser URL bar.</li>
          <li>Set <strong>Microphone</strong> to <strong>Allow</strong> and refresh.</li>
        </ol>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onRetry}
          className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
        >
          <RotateCcw size={14} />
          <span>Allow Mic & Try Again</span>
        </button>
        <button
          onClick={onDismiss}
          className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
};
