import React, { useEffect, useRef, useState } from 'react';
import HanziWriter, { HanziCharacterData, HanziWriterInstance } from 'hanzi-writer';
import { RefreshCcw, Play, CheckCircle } from 'lucide-react';
import { idbGet, idbSet } from '../utils/deviceIdentity';

const charDataMemoryCache = new Map<string, HanziCharacterData>();

const fetchStrokeDataFromCdn = (
  char: string,
  onComplete: (data: HanziCharacterData) => void,
  onErr: (err?: unknown) => void,
  idbKey?: string
) => {
  fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encodeURIComponent(char)}.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`Stroke data not found for ${char}`);
      return res.json() as Promise<HanziCharacterData>;
    })
    .then((data) => {
      charDataMemoryCache.set(char, data);
      if (idbKey) {
        idbSet(idbKey, data).catch(() => {});
      }
      onComplete(data);
    })
    .catch(onErr);
};

const cachedCharDataLoader = (
  char: string,
  onComplete: (data: HanziCharacterData) => void,
  onErr: (err?: unknown) => void
) => {
  const memCached = charDataMemoryCache.get(char);
  if (memCached) {
    onComplete(memCached);
    return;
  }

  const idbKey = `hanzi_data_${char}`;
  idbGet<HanziCharacterData>(idbKey)
    .then((cachedData) => {
      if (cachedData) {
        charDataMemoryCache.set(char, cachedData);
        onComplete(cachedData);
        return;
      }
      fetchStrokeDataFromCdn(char, onComplete, onErr, idbKey);
    })
    .catch(() => {
      fetchStrokeDataFromCdn(char, onComplete, onErr);
    });
};

interface StrokeOrderCanvasProps {
  character: string;
  width?: number;
  height?: number;
  onComplete?: () => void;
  onMistake?: (mistakeCount: number) => void;
  autoLoop?: boolean;
  hideControls?: boolean;
  animCycle?: number;
  onAnimComplete?: () => void;
  onReady?: () => void;
}

export const StrokeOrderCanvas: React.FC<StrokeOrderCanvasProps> = ({
  character,
  width = 250,
  height = 250,
  onComplete,
  onMistake,
  autoLoop = false,
  hideControls = false,
  animCycle = 0,
  onAnimComplete,
  onReady,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const writerRef = useRef<HanziWriterInstance | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const onReadyRef = useRef(onReady);
  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  const onAnimCompleteRef = useRef(onAnimComplete);
  useEffect(() => {
    onAnimCompleteRef.current = onAnimComplete;
  }, [onAnimComplete]);

  const startQuiz = () => {
    if (!writerRef.current) return;
    setIsComplete(false);
    setMistakes(0);

    writerRef.current.quiz({
      leniency: 2.0,
      showHintAfterMisses: 2,
      onMistake: () => {
        setMistakes((m) => {
          const newM = m + 1;
          if (onMistake) onMistake(newM);
          return newM;
        });
      },
      onComplete: () => {
        setIsComplete(true);
        if (onComplete) onComplete();
      },
    });
  };

  useEffect(() => {
    if (!canvasRef.current || !character) return;

    setIsLoaded(false);
    canvasRef.current.innerHTML = '';

    const singleChar = character.charAt(0);
    const writer = HanziWriter.create(canvasRef.current, singleChar, {
      width,
      height,
      padding: 10,
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 150,
      showOutline: true,
      strokeColor: '#3b82f6',
      radicalColor: '#10b981',
      outlineColor: '#e2e8f0',
      drawingColor: '#2563eb',
      drawingWidth: 26,
      charDataLoader: cachedCharDataLoader,
      onLoadCharDataSuccess: () => {
        setIsLoaded(true);
        if (onReadyRef.current) onReadyRef.current();
      },
      onLoadCharDataError: () => {
        setIsLoaded(true);
        if (onReadyRef.current) onReadyRef.current();
      },
    });

    writerRef.current = writer;

    if (!autoLoop) {
      startQuiz();
    }

    return () => {
      if (writerRef.current) {
        try {
          writerRef.current.cancelQuiz?.();
        } catch {}
      }
      if (canvasRef.current) {
        canvasRef.current.innerHTML = '';
      }
    };
  }, [character, width, height, autoLoop]);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;

    const handleTouch = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        e.preventDefault();
      }
    };

    el.addEventListener('touchstart', handleTouch, { passive: false });
    el.addEventListener('touchmove', handleTouch, { passive: false });

    return () => {
      el.removeEventListener('touchstart', handleTouch);
      el.removeEventListener('touchmove', handleTouch);
    };
  }, []);

  useEffect(() => {
    if (!autoLoop || !isLoaded || !writerRef.current || animCycle <= 0) return;

    let isMounted = true;
    let localTimeout: ReturnType<typeof setTimeout> | null = null;

    const startAnimation = () => {
      if (!writerRef.current || !isMounted) return;
      try {
        writerRef.current.hideCharacter();
        writerRef.current.animateCharacter({
          onComplete: () => {
            if (!isMounted) return;
            if (onAnimCompleteRef.current) {
              onAnimCompleteRef.current();
              return;
            }
            localTimeout = setTimeout(() => {
              if (isMounted) startAnimation();
            }, 2500);
          },
        });
      } catch (err) {
        console.error('HanziWriter animation error:', err);
      }
    };

    startAnimation();

    return () => {
      isMounted = false;
      if (localTimeout) clearTimeout(localTimeout);
    };
  }, [animCycle, isLoaded, autoLoop, character]);

  const animate = () => {
    if (!writerRef.current) return;
    setIsComplete(false);
    writerRef.current.animateCharacter({
      onComplete: () => {
        startQuiz();
      },
    });
  };

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <div
        className="relative bg-white dark:bg-slate-800 rounded-xl shadow-inner border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center"
        style={{ width: width + 20, height: height + 20 }}
      >
        <div
          ref={canvasRef}
          className="relative z-10 touch-none select-none cursor-crosshair"
          style={{
            width,
            height,
            touchAction: 'none',
            userSelect: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none',
          }}
        />

        {isComplete && (
          <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center animate-fade-in pointer-events-none z-20">
            <CheckCircle className="w-16 h-16 text-green-500 drop-shadow-md" />
          </div>
        )}
      </div>

      {!hideControls && (
        <div className="flex gap-3">
          <button
            onClick={animate}
            className="flex items-center gap-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/40 dark:hover:bg-blue-800/60 text-blue-700 dark:text-blue-300 rounded-lg transition-colors"
          >
            <Play size={18} />
            <span>Animate</span>
          </button>

          <button
            onClick={startQuiz}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-lg transition-colors"
          >
            <RefreshCcw size={18} />
            <span>Reset</span>
          </button>
        </div>
      )}

      {!hideControls && mistakes > 0 && !isComplete && (
        <div className="text-sm text-amber-600 dark:text-amber-400 animate-pulse">
          Mistakes: {mistakes}
        </div>
      )}
    </div>
  );
};
