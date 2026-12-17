import { LessonContent } from "../../../components/dailyLesson/types";
import { EnrichedDailyStory, DailyStoryVerificationResult, StoryGenerationSource } from "../types";
import { getTodayISTDateString, formatStandardStoryDate } from "./dateHelpers";

const hasLessonContent = (value: object): value is LessonContent => {
  const candidate = value as Partial<LessonContent>;
  return (
    typeof candidate.title === "string" &&
    Array.isArray(candidate.examples) &&
    candidate.examples.length > 0
  );
};

export const validateStoryForDate = (
  rawStory: unknown,
  requiredDateStr: string = getTodayISTDateString()
): DailyStoryVerificationResult => {
  if (!rawStory || typeof rawStory !== "object") {
    return {
      isValidToday: false,
      story: null,
      needsBackgroundGeneration: true,
      reason: "missing",
    };
  }

  if (!hasLessonContent(rawStory)) {
    return {
      isValidToday: false,
      story: null,
      needsBackgroundGeneration: true,
      reason: "invalid_format",
    };
  }

  const storyTargetDate =
    rawStory.storyDate ||
    rawStory.targetDate ||
    rawStory.scheduledForDate ||
    rawStory.createdDateStr;

  if (storyTargetDate !== requiredDateStr) {
    return {
      isValidToday: false,
      story: null,
      needsBackgroundGeneration: true,
      reason: "stale_date",
    };
  }

  const formattedDate =
    rawStory.formattedDate || formatStandardStoryDate(requiredDateStr, rawStory.createdAt);

  const enriched: EnrichedDailyStory = {
    ...rawStory,
    storyDate: requiredDateStr,
    formattedDate,
    targetDate: requiredDateStr,
    createdAt: rawStory.createdAt || rawStory.generatedAt || Date.now(),
    createdDateStr: rawStory.createdDateStr || requiredDateStr,
    generationSource: rawStory.generationSource || "automatic_today",
  };

  return {
    isValidToday: true,
    story: enriched,
    needsBackgroundGeneration: false,
    reason: "valid",
  };
};

export const formatStoryPayload = (
  lesson: LessonContent,
  targetDate: string,
  source: StoryGenerationSource
): EnrichedDailyStory => {
  const now = Date.now();
  const formattedDate = formatStandardStoryDate(targetDate, now);
  return {
    ...lesson,
    storyDate: targetDate,
    formattedDate,
    createdAt: lesson.createdAt || now,
    targetDate,
    createdDateStr: lesson.createdDateStr || targetDate,
    generationSource: source,
    scheduledForDate: targetDate,
    generatedAt: now,
    isPregenerated: false,
  };
};
