import { ExistingWordItem } from './types';

function normalizeText(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?'"“”‘’，。！？、\u{1F300}-\u{1FAFF}]/gu, '')
    .trim();
}

function extractTargetConcept(rawInput: string): string {
  if (!rawInput) return '';

  return rawInput
    .trim()
    .replace(
      /^(please add|can you add|could you add|add|how do you say|how to say|what is the word for|what is the phrase for|what is|translate|learn|the word|the phrase)\s+/i,
      ''
    )
    .replace(
      /\s+(please|to my vocab|to my vocabulary|to vocab|to dictionary|in chinese|to my deck|to the deck|for me)$/i,
      ''
    )
    .trim();
}

function matchesRegularPlural(a: string, b: string): boolean {
  return (
    (a.endsWith('s') && a.slice(0, -1) === b) ||
    (b.endsWith('s') && b.slice(0, -1) === a) ||
    (a.endsWith('es') && a.slice(0, -2) === b) ||
    (b.endsWith('es') && b.slice(0, -2) === a)
  );
}

export function findDuplicateWord(
  rawInput: string,
  existingWords: ExistingWordItem[]
): ExistingWordItem | null {
  if (!rawInput || !existingWords || existingWords.length === 0) return null;

  const rawClean = rawInput.trim();
  const normalizedInput = normalizeText(rawClean);

  const conceptClean = extractTargetConcept(rawClean);
  const normalizedConcept = normalizeText(conceptClean);

  for (const item of existingWords) {
    const hanziTrimmed = item.hanzi.trim();
    if (hanziTrimmed && (rawClean === hanziTrimmed || conceptClean === hanziTrimmed)) {
      return item;
    }

    const normEng = normalizeText(item.english);
    if (normEng) {
      if (normEng === normalizedInput || normEng === normalizedConcept) {
        return item;
      }

      const candidate = normalizedConcept || normalizedInput;
      if (matchesRegularPlural(candidate, normEng)) {
        return item;
      }
    }

    if (item.pinyin) {
      const normPinyin = normalizeText(item.pinyin);
      if (normPinyin && (normPinyin === normalizedInput || normPinyin === normalizedConcept)) {
        return item;
      }
    }
  }

  return null;
}
