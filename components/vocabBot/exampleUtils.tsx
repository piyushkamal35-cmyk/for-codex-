export interface ParsedExample {
  hanzi: string;
  pinyin: string;
  english: string;
}

export function parseExample(
  rawExample?: string,
  explicitHanzi?: string,
  explicitPinyin?: string,
  explicitEnglish?: string
): ParsedExample | null {
  if (explicitHanzi && (explicitPinyin || explicitEnglish)) {
    return {
      hanzi: explicitHanzi.trim(),
      pinyin: (explicitPinyin || '').trim(),
      english: (explicitEnglish || '').trim(),
    };
  }

  if (!rawExample || !rawExample.trim()) return null;

  const text = rawExample.trim();

  const parenMatch = text.match(/^([^\(（]+)[\(（]([^\)）]+)[\)）]$/);
  if (parenMatch) {
    const hanzi = parenMatch[1].trim();
    const insideParen = parenMatch[2].trim();

    const splitMatch = insideParen.split(/\s*[-–—:]\s*|\s*;\s*|\s*\/\s*/);
    if (splitMatch.length >= 2) {
      return {
        hanzi,
        pinyin: splitMatch[0].trim(),
        english: splitMatch.slice(1).join(' - ').trim().replace(/^['"]|['"]$/g, ''),
      };
    }

    return {
      hanzi,
      pinyin: insideParen,
      english: '',
    };
  }

  const chineseEndIdx = text.search(/[a-zA-Z]/);
  if (chineseEndIdx > 0) {
    const hanzi = text.slice(0, chineseEndIdx).replace(/[()（）]/g, '').trim();
    const remainder = text.slice(chineseEndIdx).replace(/[()（）]/g, '').trim();

    const parts = remainder.split(/\s*[-–—:]\s*/);
    if (parts.length >= 2) {
      return {
        hanzi,
        pinyin: parts[0].trim(),
        english: parts.slice(1).join(' - ').trim(),
      };
    }

    return {
      hanzi,
      pinyin: remainder,
      english: '',
    };
  }

  return {
    hanzi: text,
    pinyin: '',
    english: '',
  };
}

export function isSentenceEntry(entry: {
  isSentence?: boolean;
  english?: string;
  hanzi?: string;
}): boolean {
  if (typeof entry.isSentence === 'boolean') {
    return entry.isSentence;
  }
  const eng = (entry.english || '').trim();
  const hanzi = (entry.hanzi || '').trim();

  if (/[?.!。？！]/.test(eng) || /[?.!。？！]/.test(hanzi)) {
    return true;
  }

  return eng.split(/\s+/).filter(Boolean).length >= 4;
}
