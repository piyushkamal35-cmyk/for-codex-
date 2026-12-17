import React from "react";
import { Calendar, Sparkles } from "lucide-react";
import { LessonContent } from "../../../components/dailyLesson/types";
import { formatStandardStoryDate } from "../helpers/dateHelpers";

interface DailyStoryBadgeProps {
  story: LessonContent | null;
  className?: string;
}

export const DailyStoryBadge: React.FC<DailyStoryBadgeProps> = ({
  story,
  className = "",
}) => {
  if (!story) return null;

  const dateText =
    story.formattedDate ||
    formatStandardStoryDate(
      story.storyDate || story.targetDate || story.scheduledForDate,
      story.createdAt
    );
  const isCustom = story.generationSource === "manual_regeneration";

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm transition-all ${
        isCustom
          ? "bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-500/25"
          : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/25"
      } ${className}`}
      title={isCustom ? `Fresh custom story • ${dateText}` : `Daily lesson • ${dateText}`}
    >
      {isCustom ? (
        <Sparkles size={13} className="text-purple-500 shrink-0" />
      ) : (
        <Calendar size={13} className="text-emerald-500 shrink-0" />
      )}
      <span className="font-medium tracking-tight">{dateText}</span>
    </div>
  );
};
