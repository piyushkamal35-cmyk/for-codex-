import { initialDefaultSentences } from "./initialVocabulary.js";

interface OfflineDictionaryEntry {
  hanzi: string;
  pinyin: string;
  example: string;
  memorizationTip: string;
}

interface FallbackVocabEntry extends OfflineDictionaryEntry {
  english: string;
}

type FallbackLesson = {
  title: string;
  focus: string;
  introduction: string;
  examples: Array<{
    english: string;
    hanzi: string;
    pinyin: string;
    explanation: string;
  }>;
  exercise: Array<{
    question: string;
    answer: string;
    hint: string;
  }>;
  quiz: Array<{
    question: string;
    options: string[];
    correctAnswer: string;
  }>;
};

export const OFFLINE_DICTIONARY: Record<string, OfflineDictionaryEntry> = {
  hello: { hanzi: "你好", pinyin: "nǐ hǎo", example: "Hello, nice to meet you! (nǐ hǎo)", memorizationTip: "Literally 'you good', the universal greeting." },
  thanks: { hanzi: "谢谢", pinyin: "xiè xie", example: "Thank you very much! (xiè xie)", memorizationTip: "Falling 4th tone on the first character." },
  "thank you": { hanzi: "谢谢", pinyin: "xiè xie", example: "Thank you very much! (xiè xie)", memorizationTip: "Falling 4th tone on the first character." },
  goodbye: { hanzi: "再见", pinyin: "zài jiàn", example: "Goodbye, see you tomorrow! (zài jiàn)", memorizationTip: "Literally means 'again see'." },
  water: { hanzi: "水", pinyin: "shuǐ", example: "I want to drink water (wǒ yào hē shuǐ)", memorizationTip: "Dipping 3rd tone like pouring water into a glass." },
  tea: { hanzi: "茶", pinyin: "chá", example: "Do you like drinking green tea? (chá)", memorizationTip: "Rising 2nd tone like steam rising from hot tea." },
  coffee: { hanzi: "咖啡", pinyin: "kā fēi", example: "A cup of hot coffee please (kā fēi)", memorizationTip: "Phonetic loanword, both high flat 1st tones." },
  eat: { hanzi: "吃", pinyin: "chī", example: "Let's go eat lunch! (chī fàn)", memorizationTip: "High flat 1st tone with mouth radical." },
  drink: { hanzi: "喝", pinyin: "hē", example: "Drink some warm water (hē shuǐ)", memorizationTip: "1st tone high pitch." },
  good: { hanzi: "好", pinyin: "hǎo", example: "Very good job! (hěn hǎo)", memorizationTip: "Combination of woman and child radical symbolizing goodness." },
  friend: { hanzi: "朋友", pinyin: "péng you", example: "He is my good friend (péng you)", memorizationTip: "Two moons together make good friends." },
  love: { hanzi: "爱", pinyin: "ài", example: "I love learning Chinese! (wǒ ài xué zhōng wén)", memorizationTip: "Sharp 4th falling tone." },
};

export const FALLBACK_WORDS_POOL: FallbackVocabEntry[] = [
  { english: "water", hanzi: "水", pinyin: "shuǐ", example: "Wǒ xiǎng hē shuǐ. (I want to drink water.)", memorizationTip: "3rd dipping tone, like a cup filling up." },
  { english: "food", hanzi: "食物", pinyin: "shíwù", example: "Zhèlǐ de shíwù hěn hǎochī. (The food here is delicious.)", memorizationTip: "shí means eat, wù means things." },
  { english: "friend", hanzi: "朋友", pinyin: "péngyǒu", example: "Tā shì wǒ de hǎo péngyǒu. (He is my good friend.)", memorizationTip: "Two moon characters walking side by side." },
  { english: "family", hanzi: "家人", pinyin: "jiārén", example: "Wǒ ài wǒ de jiārén. (I love my family.)", memorizationTip: "Literally 'home person'." },
  { english: "work", hanzi: "工作", pinyin: "gōngzuò", example: "Wǒ jīntiān yào gōngzuò. (I need to work today.)", memorizationTip: "gōng is the tool/work radical." },
  { english: "time", hanzi: "时间", pinyin: "shíjiān", example: "Nǐ yǒu shíjiān ma? (Do you have time?)", memorizationTip: "shí relates to solar hours." },
  { english: "money", hanzi: "钱", pinyin: "qián", example: "Zhège duōshao qián? (How much money is this?)", memorizationTip: "Rising 2nd tone, metal gold radical on left." },
  { english: "book", hanzi: "书", pinyin: "shū", example: "Wǒ xǐhuan kàn shū. (I like reading books.)", memorizationTip: "1st high flat tone, looks like pages on a shelf." },
  { english: "phone", hanzi: "手机", pinyin: "shǒujī", example: "Wǒ de shǒujī zài nǎlǐ? (Where is my cell phone?)", memorizationTip: "shǒu is hand, jī is machine = hand machine!" },
  { english: "computer", hanzi: "电脑", pinyin: "diànnǎo", example: "Wǒ yòng diànnǎo gōngzuò. (I use the computer for work.)", memorizationTip: "diàn is electric, nǎo is brain = electric brain!" },
  { english: "house", hanzi: "房子", pinyin: "fángzi", example: "Zhè shì tā de fángzi. (This is his house.)", memorizationTip: "2nd tone rising fáng." },
  { english: "car", hanzi: "汽车", pinyin: "qìchē", example: "Tā mǎi le xīn qìchē. (He bought a new car.)", memorizationTip: "Steam/gas vehicle." },
  { english: "cat", hanzi: "猫", pinyin: "māo", example: "Kě'ài de xiǎomāo. (A cute little cat.)", memorizationTip: "Sounds just like a cat meowing: māo!" },
  { english: "dog", hanzi: "狗", pinyin: "gǒu", example: "Zhè zhī gǒu hěn cōngmíng. (This dog is very smart.)", memorizationTip: "3rd dipping tone gǒu." },
  { english: "sun", hanzi: "太阳", pinyin: "tàiyáng", example: "Jīntiān tàiyáng hěn dà. (The sun is very bright today.)", memorizationTip: "tài means great, yáng means positive light." },
  { english: "moon", hanzi: "月亮", pinyin: "yuèliang", example: "Jīnwǎn de yuèliang hěn yuán. (Tonight's moon is very round.)", memorizationTip: "yuè is the moon radical." },
  { english: "teacher", hanzi: "老师", pinyin: "lǎoshī", example: "Lǎoshī zǎoshang hǎo! (Good morning, teacher!)", memorizationTip: "lǎo shows respect for experience." },
  { english: "student", hanzi: "学生", pinyin: "xuésheng", example: "Tā shì dàxué shēng. (She is a university student.)", memorizationTip: "xué means learn, shēng means person/birth." },
  { english: "doctor", hanzi: "医生", pinyin: "yīshēng", example: "Wǒ xūyào kàn yīshēng. (I need to see a doctor.)", memorizationTip: "yī is medical medicine." },
  { english: "hospital", hanzi: "医院", pinyin: "yīyuàn", example: "Yīyuàn zài nǎlǐ? (Where is the hospital?)", memorizationTip: "yuàn is courtyard / institution." },
  { english: "restaurant", hanzi: "饭馆", pinyin: "fànguǎn", example: "Zhège fànguǎn hěn hǎochī. (This restaurant is very delicious.)", memorizationTip: "fàn is rice/meal, guǎn is establishment." },
  { english: "music", hanzi: "音乐", pinyin: "yīnyuè", example: "Wǒ xǐhuan tīng yīnyuè. (I like listening to music.)", memorizationTip: "yī is sound, yuè is joyful melody." },
  { english: "movie", hanzi: "电影", pinyin: "diànyǐng", example: "Wǒmen qù kàn diànyǐng ba. (Let's go watch a movie.)", memorizationTip: "diàn (electric) + yǐng (shadow) = electric shadow!" },
  { english: "weather", hanzi: "天气", pinyin: "tiānqì", example: "Jīntiān tiānqì hěn hǎo. (The weather is very nice today.)", memorizationTip: "tiān is sky/day, qì is air/energy." },
  { english: "coffee", hanzi: "咖啡", pinyin: "kāfēi", example: "Lái yībēi kāfēi. (Bring a cup of coffee.)", memorizationTip: "Phonetic loanword for coffee." },
  { english: "tea", hanzi: "茶", pinyin: "chá", example: "Nǐ hē lǜchá ma? (Do you drink green tea?)", memorizationTip: "Grass radical at the top with people picking tea leaves." },
  { english: "apple", hanzi: "苹果", pinyin: "píngguǒ", example: "Hóngsè de píngguǒ. (Red apple.)", memorizationTip: "píng means peace, guǒ means fruit." },
  { english: "bag", hanzi: "包", pinyin: "bāo", example: "Zhè shì wǒ de bāo. (This is my bag.)", memorizationTip: "1st tone high pitch bāo." },
  { english: "door", hanzi: "门", pinyin: "mén", example: "Qǐng guān mén. (Please close the door.)", memorizationTip: "Looks like a doorway." },
  { english: "window", hanzi: "窗户", pinyin: "chuānghu", example: "Dǎkāi chuānghu. (Open the window.)", memorizationTip: "chuāng has hole roof radical." },
  { english: "table", hanzi: "桌子", pinyin: "zhuōzi", example: "Zài zhuōzi shàng. (On the table.)", memorizationTip: "Wood radical at the base." },
  { english: "chair", hanzi: "椅子", pinyin: "yǐzi", example: "Qǐng zuò yǐzi. (Please sit in the chair.)", memorizationTip: "Wood radical on the left." },
  { english: "shoes", hanzi: "鞋子", pinyin: "xiézi", example: "Xīn xiézi. (New shoes.)", memorizationTip: "Leather radical on the left." },
  { english: "clothes", hanzi: "衣服", pinyin: "yīfu", example: "Piàoliang de yīfu. (Pretty clothes.)", memorizationTip: "Clothing radical." },
  { english: "sleep", hanzi: "睡觉", pinyin: "shuìjiào", example: "Wǒ yào shuìjiào le. (I am going to sleep now.)", memorizationTip: "Eye radical on shuì." },
  { english: "morning", hanzi: "早上", pinyin: "zǎoshang", example: "Zǎoshang hǎo! (Good morning!)", memorizationTip: "Sun rising above the horizon." },
  { english: "night", hanzi: "晚上", pinyin: "wǎnshang", example: "Wǎn'ān! (Good night!)", memorizationTip: "wǎn relates to evening sunset." },
  { english: "train", hanzi: "火车", pinyin: "huǒchē", example: "Zuò huǒchē qù Běijīng. (Take the train to Beijing.)", memorizationTip: "huǒ (fire) + chē (car) = fire cart!" },
  { english: "airplane", hanzi: "飞机", pinyin: "fēijī", example: "Fēijī zhèngzài qǐfēi. (The airplane is taking off.)", memorizationTip: "fēi (fly) + jī (machine) = flying machine!" },
  { english: "school", hanzi: "学校", pinyin: "xuéxiào", example: "Wǒ zài xuéxiào xuéxí. (I study at school.)", memorizationTip: "xué (learn) + xiào (school/campus)." },
  { english: "supermarket", hanzi: "超市", pinyin: "chāoshì", example: "Qù chāoshì mǎicài. (Go to the supermarket to buy groceries.)", memorizationTip: "chāo (super) + shì (market)." },
  { english: "hotel", hanzi: "酒店", pinyin: "jiǔdiàn", example: "Zhè jiā jiǔdiàn hěn gāojí. (This hotel is very high-end.)", memorizationTip: "jiǔ (wine) + diàn (shop/inn)." },
  { english: "airport", hanzi: "机场", pinyin: "jīchǎng", example: "Dào jīchǎng jiē péngyou. (Go to the airport to pick up a friend.)", memorizationTip: "jī (plane) + chǎng (field/ground)." },
  { english: "subway", hanzi: "地铁", pinyin: "dìtiě", example: "Zuò dìtiě hěn fāngbiàn. (Taking the subway is very convenient.)", memorizationTip: "dì (ground) + tiě (iron/rail)." },
  { english: "bus", hanzi: "公交车", pinyin: "gōngjiāochē", example: "Gōngjiāochē lái le. (The bus has arrived.)", memorizationTip: "Public transit vehicle." },
  { english: "happy", hanzi: "高兴", pinyin: "gāoxìng", example: "Wǒ jīntiān hěn gāoxìng. (I am very happy today.)", memorizationTip: "gāo is high, xìng is spirit." },
  { english: "busy", hanzi: "忙", pinyin: "máng", example: "Nǐ zuìjìn máng ma? (Are you busy lately?)", memorizationTip: "Heart radical next to death radical = so busy heart is dying!" },
  { english: "tired", hanzi: "累", pinyin: "lèi", example: "Jīntiān gōngzuò hěn lèi. (Work was very tiring today.)", memorizationTip: "Field radical over silk radical." },
  { english: "delicious", hanzi: "好吃", pinyin: "hǎochī", example: "Zhè dào cài hěn hǎochī. (This dish is delicious.)", memorizationTip: "hǎo (good) + chī (to eat)." },
];

const EXTRA_FALLBACK_SENTENCES: FallbackVocabEntry[] = [
  { english: "Where is the nearest bank?", hanzi: "最近的银行在哪里？", pinyin: "Zuìjìn de yínháng zài nǎlǐ?", example: "Zuìjìn de yínháng zài nǎlǐ? (Where is the nearest bank?)", memorizationTip: "zuìjìn = closest/nearest, yínháng = silver trade/bank." },
  { english: "Can I pay with credit card?", hanzi: "可以刷信用卡吗？", pinyin: "Kěyǐ shuā xìnyòngkǎ ma?", example: "Kěyǐ shuā xìnyòngkǎ ma? (Can I pay with credit card?)", memorizationTip: "shuā = swipe, xìnyòngkǎ = credit card." },
  { english: "I want to buy a train ticket to Shanghai.", hanzi: "我想买一张去上海的火车票。", pinyin: "Wǒ xiǎng mǎi yīzhāng qù Shànghǎi de huǒchēpiào.", example: "Wǒ xiǎng mǎi yīzhāng qù Shànghǎi de huǒchēpiào. (I want to buy a train ticket to Shanghai.)", memorizationTip: "yīzhāng = one sheet/flat ticket, huǒchēpiào = train ticket." },
  { english: "Please wait a moment.", hanzi: "请稍等一下。", pinyin: "Qǐng shāoděng yīxià.", example: "Qǐng shāoděng yīxià. (Please wait a moment.)", memorizationTip: "qǐng = please, shāoděng = wait briefly." },
];

export const FALLBACK_SENTENCES_POOL: FallbackVocabEntry[] = [
  ...initialDefaultSentences.map(({ english, hanzi, pinyin, example, memorizationTip }) => ({
    english,
    hanzi,
    pinyin,
    example: example || "",
    memorizationTip: memorizationTip || "",
  })),
  ...EXTRA_FALLBACK_SENTENCES,
];

export const FALLBACK_LESSON: FallbackLesson = {
  title: "Basic Greetings & Everyday Vocabulary",
  focus: "Speaking & Listening",
  introduction: "Master essential greetings and basic daily expressions.",
  examples: [
    { english: "Hello", hanzi: "你好", pinyin: "nǐ hǎo", explanation: "Standard friendly greeting." },
    { english: "Thank you", hanzi: "谢谢", pinyin: "xièxie", explanation: "Express gratitude." },
    { english: "Goodbye", hanzi: "再见", pinyin: "zàijiàn", explanation: "Saying farewell." },
  ],
  exercise: [
    { question: "How do you say 'Thank you' in Chinese?", answer: "xièxie", hint: "Pronounced xièxie" },
  ],
  quiz: [
    { question: "Which of these means 'Hello'?", options: ["xièxie", "zàijiàn", "nǐ hǎo", "shuǐ"], correctAnswer: "nǐ hǎo" },
  ],
};
