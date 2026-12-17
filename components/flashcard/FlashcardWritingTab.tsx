import React from 'react';
import toast from 'react-hot-toast';
import { StrokeOrderCanvas } from '../StrokeOrderCanvas';
import { Modal } from '../Modal';

interface FlashcardWritingTabProps {
  wordChars: string[];
  fullscreenCharIndex: number | null;
  setFullscreenCharIndex: (index: number | null) => void;
  animCycle: number;
  handleCharReady: () => void;
  handleCharAnimComplete: () => void;
}

export const FlashcardWritingTab: React.FC<FlashcardWritingTabProps> = ({
  wordChars,
  fullscreenCharIndex,
  setFullscreenCharIndex,
  animCycle,
  handleCharReady,
  handleCharAnimComplete,
}) => {
  const fullscreenChar =
    fullscreenCharIndex !== null ? wordChars[fullscreenCharIndex] : undefined;
  const canvasSize =
    fullscreenChar !== undefined && typeof window !== 'undefined'
      ? Math.min(window.innerWidth - 60, 280)
      : 280;

  return (
    <div className="space-y-4">
      <Modal
        isOpen={fullscreenChar !== undefined}
        onClose={() => setFullscreenCharIndex(null)}
      >
        {fullscreenChar !== undefined && (
          <div className="flex flex-col items-center">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1">
              Practice Character
            </h3>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-4 text-center">
              Trace along with stroke order guidelines
            </p>
            <StrokeOrderCanvas
              character={fullscreenChar}
              width={canvasSize}
              height={canvasSize}
              onComplete={() => {
                toast.success('Perfect writing!', { icon: '📝' });
              }}
            />
          </div>
        )}
      </Modal>

      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 text-center">
        Tap any character to practice stroke-by-stroke writing
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        {wordChars.map((char, index) => (
          <div
            key={`preview-${char}-${index}`}
            className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700 flex flex-col items-center cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-500 transition-all shadow-xs"
            onClick={() => setFullscreenCharIndex(index)}
          >
            <div className="pointer-events-none">
              <StrokeOrderCanvas
                character={char}
                width={180}
                height={180}
                autoLoop
                hideControls
                animCycle={animCycle}
                onReady={handleCharReady}
                onAnimComplete={handleCharAnimComplete}
              />
            </div>
            <span className="text-xs font-bold text-indigo-500 mt-2">
              Practice &rarr;
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
