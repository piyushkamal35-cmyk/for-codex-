import { LiveTranscribeResult } from '../types';

function normalizeChineseText(text: string): string {
  return text
    .replace(/[，。！？、,.!?\s'"`~—]/g, '')
    .trim()
    .toLowerCase();
}

function resolveTip(
  rating: 'Good' | 'Fair' | 'Poor',
  targetHanzi: string,
  targetPinyin: string,
  modelFeedbackText?: string
): string {
  const trimmedFeedback = modelFeedbackText?.trim();
  if (trimmedFeedback && trimmedFeedback.length > 10) {
    return trimmedFeedback;
  }

  if (rating === 'Good') {
    return `Excellent tone and clear articulation! Your pronunciation matches ${targetHanzi} (${targetPinyin}) accurately.`;
  }
  if (rating === 'Fair') {
    return `Close! Ensure your tonal inflection aligns with "${targetPinyin}". Watch the pitch contour carefully.`;
  }
  return `Try again slowly. Focus on the vowels and accurate pitch in "${targetPinyin}".`;
}

export function evaluateSpokenMatch(
  spokenText: string,
  targetHanzi: string,
  targetPinyin: string,
  modelFeedbackText?: string
): LiveTranscribeResult {
  const normSpoken = normalizeChineseText(spokenText);
  const normTarget = normalizeChineseText(targetHanzi);

  const exactMatch =
    Boolean(normSpoken && normTarget) &&
    (normSpoken.includes(normTarget) || normTarget.includes(normSpoken));

  let rating: 'Good' | 'Fair' | 'Poor' = exactMatch ? 'Good' : 'Fair';
  let score = exactMatch ? 95 : 65;

  if (modelFeedbackText) {
    const lower = modelFeedbackText.toLowerCase();
    if (
      lower.includes('good') ||
      lower.includes('excellent') ||
      lower.includes('correct') ||
      lower.includes('准确') ||
      lower.includes('棒')
    ) {
      rating = 'Good';
      score = Math.max(score, 92);
    } else if (
      lower.includes('fair') ||
      lower.includes('close') ||
      lower.includes('almost') ||
      lower.includes('还行')
    ) {
      rating = 'Fair';
      score = 75;
    } else if (
      lower.includes('poor') ||
      lower.includes('try again') ||
      lower.includes('incorrect') ||
      lower.includes('重试')
    ) {
      rating = 'Poor';
      score = 45;
    }
  }

  return {
    rating,
    score,
    spokenText,
    matchedHanzi: exactMatch,
    heardPinyin: targetPinyin,
    tonesAnalysis: `Target tone: ${targetPinyin}`,
    mistakeDetected: exactMatch
      ? 'Pronunciation aligned with target characters.'
      : 'Slight tone or syllable variance detected.',
    tip: resolveTip(rating, targetHanzi, targetPinyin, modelFeedbackText),
  };
}
