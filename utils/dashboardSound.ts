type DashboardSoundType = "start" | "stop";

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

export const playDashboardSound = (type: DashboardSoundType): void => {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const isStart = type === "start";
    const startFreq = isStart ? 440 : 880;
    const endFreq = isStart ? 880 : 440;

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "sine";
    osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.05);
    if (!isStart) {
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
    }

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
    osc.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch (e: unknown) {
    console.error("Audio playback failed", e);
  }
};
