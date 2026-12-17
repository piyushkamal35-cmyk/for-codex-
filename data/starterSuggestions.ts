interface StarterSuggestion {
  hanzi: string;
  pinyin: string;
  english: string;
  example: string;
  memorizationTip: string;
}

export const STARTER_SUGGESTIONS: readonly StarterSuggestion[] = [
  {
    hanzi: "你好",
    pinyin: "nǐ hǎo",
    english: "Hello",
    example: "你好！很高兴认识你。 (Hello! Nice to meet you.)",
    memorizationTip: "你 (you) + 好 (good) = wishing someone well!",
  },
  {
    hanzi: "谢谢",
    pinyin: "xièxie",
    english: "Thank you",
    example: "非常感谢你的帮助！ (Thank you very much for your help!)",
    memorizationTip: "Double 'xie' sounds polite and appreciative.",
  },
  {
    hanzi: "咖啡",
    pinyin: "kāfēi",
    english: "Coffee",
    example: "我想喝一杯热咖啡。 (I want to drink a cup of hot coffee.)",
    memorizationTip: "Phonetic loanword that sounds just like coffee!",
  },
  {
    hanzi: "朋友",
    pinyin: "péngyou",
    english: "Friend",
    example: "我们是最好的朋友。 (We are best friends.)",
    memorizationTip: "Two people walking together side by side.",
  },
  {
    hanzi: "太棒了",
    pinyin: "tài bàng le",
    english: "Awesome",
    example: "你做得太棒了！ (You did an awesome job!)",
    memorizationTip: "棒 means solid like a champion!",
  },
  {
    hanzi: "再见",
    pinyin: "zàijiàn",
    english: "Goodbye",
    example: "明天见，再见！ (See you tomorrow, goodbye!)",
    memorizationTip: "再 (again) + 见 (see) = see you again!",
  },
];
