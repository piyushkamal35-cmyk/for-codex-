interface SRSState {
  interval: number;
  easeFactor: number;
  repetitions: number;
}

interface SRSResult extends SRSState {
  nextReviewDate: number;
}

interface FormattedExample {
  pinyin: string;
  english: string;
  fullFormatted: string;
  speakableText: string;
}


export const getISTDateString = (timestamp?: number): string => {
  const date = timestamp ? new Date(timestamp) : new Date();
  return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
};

export const getDaysDifference = (dateStr1: string, dateStr2: string): number => {
  const d1 = new Date(dateStr1);
  const d2 = new Date(dateStr2);
  d1.setHours(0, 0, 0, 0);
  d2.setHours(0, 0, 0, 0);
  const diffTime = Math.abs(d1.getTime() - d2.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const getISTWeekStartString = (): string => {
  const date = new Date();
  const istString = date.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
  const istDate = new Date(istString);
  const day = istDate.getDay();
  istDate.setDate(istDate.getDate() - day);
  return istDate.toLocaleDateString('en-CA');
};

export const calculateNextSRS = (
  quality: number,
  currentSRS: SRSState
): SRSResult => {
  let { interval, easeFactor, repetitions } = currentSRS;

  if (quality >= 3) {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  } else {
    repetitions = 0;
    interval = 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;

  const nextReviewDate = Date.now() + interval * 24 * 60 * 60 * 1000;

  return {
    interval,
    easeFactor,
    repetitions,
    nextReviewDate
  };
};

const isPinyinOrChinese = (str: string): boolean => {
  if (!str) return false;
  if (/[\u4e00-\u9fa5]/.test(str)) return true;
  if (/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ]/.test(str)) return true;
  const pinyinMarkers = /\b(wǒ|nǐ|tā|men|shì|bù|hěn|de|le|ma|ne|ba|yǒu|zài|zhè|nà|shénme|zěnme|yào|xiǎng|kěyǐ|qǐng|xièxie|zàijiàn)\b/i;
  return pinyinMarkers.test(str);
};

const buildFormattedExample = (part1: string, part2: string): FormattedExample => {
  const isReversed = !isPinyinOrChinese(part1) && isPinyinOrChinese(part2);
  const pinyinText = isReversed ? part2 : part1;
  const englishText = isReversed ? part1 : part2;

  return {
    pinyin: pinyinText,
    english: englishText,
    fullFormatted: englishText ? `${pinyinText} (${englishText})` : pinyinText,
    speakableText: pinyinText,
  };
};

export const formatExampleSentence = (rawExample?: string): FormattedExample => {
  if (!rawExample || !rawExample.trim()) {
    return { pinyin: '', english: '', fullFormatted: '', speakableText: '' };
  }

  const raw = rawExample.trim();
  const bracketMatch = raw.match(/^(.*?)[（(\[]\s*(.*?)\s*[）)\]]\s*$/);

  if (bracketMatch) {
    const part1 = bracketMatch[1].trim().replace(/^[（(\[]|[）)\]]$/g, '').trim();
    const part2 = bracketMatch[2].trim().replace(/^[（(\[]|[）)\]]$/g, '').trim();
    return buildFormattedExample(part1, part2);
  }

  if (raw.includes(' - ') || raw.includes(' : ')) {
    const parts = raw.split(/\s*[-:]\s*/);
    const part1 = parts[0].trim();
    const part2 = parts.slice(1).join(' - ').trim();
    return buildFormattedExample(part1, part2);
  }

  return {
    pinyin: raw,
    english: '',
    fullFormatted: raw,
    speakableText: raw,
  };
};

const pendingStorageWrites = new Map<string, ReturnType<typeof setTimeout>>();

const asyncStorageSet = (key: string, data: unknown): void => {
  const performWrite = (): void => {
    try {
      const serialized = typeof data === 'string' ? data : JSON.stringify(data);
      localStorage.setItem(key, serialized);
    } catch {
    }
  };

  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    window.requestIdleCallback(performWrite, { timeout: 400 });
  } else {
    setTimeout(performWrite, 0);
  }
};

export const debouncedStorageSet = (key: string, data: unknown, delayMs = 250): void => {
  const existingTimer = pendingStorageWrites.get(key);
  if (existingTimer) {
    clearTimeout(existingTimer);
  }

  const timer = setTimeout(() => {
    pendingStorageWrites.delete(key);
    asyncStorageSet(key, data);
  }, delayMs);

  pendingStorageWrites.set(key, timer);
};
