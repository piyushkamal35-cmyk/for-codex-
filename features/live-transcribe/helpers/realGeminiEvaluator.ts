import { LiveTranscribeResult } from '../types';

interface EvaluateParams {
  targetHanzi: string;
  targetPinyin: string;
  spokenTranscript: string;
  userBase64?: string;
  mimeType?: string;
}

import { resolveApiUrl } from '../../../utils/apiUrl';

interface AssessPronunciationResponse {
  accuracyScore?: number;
  rating?: string;
  heard?: string;
  heardPinyin?: string;
  matched?: boolean;
  tonesAnalysis?: string;
  mistakeDetected?: string;
  coachTip?: string;
  tip?: string;
}

function resolveScore(data: AssessPronunciationResponse): number {
  if (typeof data.accuracyScore === 'number') {
    return Math.max(0, Math.min(100, Math.round(data.accuracyScore)));
  }
  if (data.rating === 'Good') return 90;
  if (data.rating === 'Poor') return 45;
  return 70;
}

function resolveRating(
  rawRating: string | undefined,
  score: number
): 'Good' | 'Fair' | 'Poor' {
  if (rawRating === 'Good' || rawRating === 'Fair' || rawRating === 'Poor') {
    return rawRating;
  }
  if (score >= 85) return 'Good';
  if (score >= 60) return 'Fair';
  return 'Poor';
}

export async function evaluatePronunciationWithGemini({
  targetHanzi,
  targetPinyin,
  spokenTranscript,
  userBase64,
  mimeType = 'audio/webm',
}: EvaluateParams): Promise<LiveTranscribeResult> {
  const response = await fetch(resolveApiUrl('/api/assess-pronunciation'), {
    method: 'POST',
    signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(25000) : undefined,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetHanzi,
      targetPinyin,
      spokenTranscript: spokenTranscript.trim(),
      userBase64,
      mimeType,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini evaluation failed: ${errorText || response.statusText}`);
  }

  const data = (await response.json()) as AssessPronunciationResponse;
  const score = resolveScore(data);
  const rating = resolveRating(data.rating, score);

  return {
    rating,
    score,
    spokenText: data.heard || spokenTranscript || targetHanzi,
    heardPinyin: data.heardPinyin || '',
    matchedHanzi: Boolean(data.matched),
    tonesAnalysis: data.tonesAnalysis || '',
    mistakeDetected: data.mistakeDetected || '',
    tip: data.coachTip || data.tip || 'Practice matching tone contours and clear pronunciation.',
  };
}
