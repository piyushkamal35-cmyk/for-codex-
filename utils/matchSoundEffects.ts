import { geminiService } from '../geminiService';

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

const playSynthSound = (
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  sweepTo?: number
): void => {
  try {
    const AudioContextClass =
      window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    if (sweepTo) {
      osc.frequency.exponentialRampToValueAtTime(sweepTo, ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
    osc.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch (e: unknown) {
    console.error('Audio synthesizer playback failed', e);
  }
};

export const playMatchSound = (): void => {
  playSynthSound(523.25, 0.12, 'sine');
  setTimeout(() => {
    playSynthSound(659.25, 0.22, 'sine');
  }, 80);
};

export const playWrongSound = (): void => {
  playSynthSound(170, 0.25, 'sawtooth', 90);
};

export const playClickSound = (): void => {
  playSynthSound(400, 0.06, 'sine');
};

export const playVictorySound = (): void => {
  const notes = [261.63, 329.63, 392.0, 523.25, 659.25];
  notes.forEach((freq, idx) => {
    setTimeout(() => {
      playSynthSound(freq, 0.25, 'sine');
    }, idx * 90);
  });
};

export const speakChineseWord = (text: string, onEnd?: () => void): void => {
  geminiService
    .speak(text)
    .catch(() => {})
    .finally(() => {
      onEnd?.();
    });
};

export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
