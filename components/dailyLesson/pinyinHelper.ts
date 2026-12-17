import { pinyin } from "pinyin-pro";

const FULLWIDTH_PUNCTUATION: Record<string, string> = {
  "，": ",",
  "。": ".",
  "！": "!",
  "？": "?",
};

export const toPinyinOnly = (text: string): string => {
  if (!text) return "";
  if (!/[\u4e00-\u9fa5]/.test(text)) return text;

  try {
    const py = pinyin(text, { toneType: "symbol", nonZh: "consecutive" });
    if (!py) return py;

    const cleaned = py
      .replace(/\s+([!?,.，。！？])/g, "$1")
      .replace(/[，。！？]/g, (char) => FULLWIDTH_PUNCTUATION[char] ?? char);

    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  } catch {
    return text;
  }
};
