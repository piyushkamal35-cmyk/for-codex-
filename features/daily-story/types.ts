import { LessonContent } from "../../components/dailyLesson/types";

export type StoryGenerationSource =
  | "automatic_today"
  | "manual_regeneration"
  | "fallback"
  | (string & {});

export interface DailyStoryMetadata {
  createdAt: number;
  targetDate: string;
  createdDateStr: string;
  generationSource: StoryGenerationSource;
  storyDate?: string;
  formattedDate?: string;
  isPregenerated?: boolean;
}

export type EnrichedDailyStory = LessonContent & DailyStoryMetadata;

export interface DailyStoryVerificationResult {
  isValidToday: boolean;
  story: EnrichedDailyStory | null;
  needsBackgroundGeneration: boolean;
  reason: "valid" | "missing" | "stale_date" | "invalid_format";
}
