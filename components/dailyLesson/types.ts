export interface LessonExample {
  hanzi: string;
  pinyin: string;
  english: string;
  explanation: string;
}

export interface LessonExercise {
  question: string;
  answer: string;
  hint: string;
}

export interface LessonQuizItem {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface LessonContent {
  title: string;
  focus: string;
  introduction: string;
  examples: LessonExample[];
  exercise: LessonExercise[];
  quiz: LessonQuizItem[];
  isPregenerated?: boolean;
  generatedAt?: number;
  scheduledForDate?: string;
  createdAt?: number;
  targetDate?: string;
  createdDateStr?: string;
  generationSource?: string;
  storyDate?: string;
  formattedDate?: string;
}

export type Stage = "hook" | "concepts" | "practice" | "quiz" | "victory";

export interface DailyLessonModalProps {
  onClose: () => void;
  completeDailyLesson?: () => void;
}
