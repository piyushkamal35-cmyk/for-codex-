import React from "react";
import { RotateCcw } from "lucide-react";
import toast from "react-hot-toast";

interface StoryRegenerateButtonProps {
  onRegenerate: () => void;
  isRegenerating?: boolean;
  isCompletedToday?: boolean;
  className?: string;
}

export const StoryRegenerateButton: React.FC<StoryRegenerateButtonProps> = ({
  onRegenerate,
  isRegenerating = false,
  isCompletedToday = false,
  className = "",
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isCompletedToday) {
      toast("Complete today's lesson first to unlock extra stories!", {
        icon: "🔒",
      });
      return;
    }
    if (!isRegenerating) {
      onRegenerate();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isRegenerating}
      title={
        isCompletedToday
          ? "Generate a different story for today"
          : "Complete today's lesson first to unlock different stories"
      }
      aria-label="Generate a different story"
      className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 ${
        isCompletedToday
          ? "bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 text-white shadow-md shadow-indigo-500/25 hover:scale-105 active:scale-95 border border-indigo-400/40 cursor-pointer"
          : "bg-slate-200/60 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border border-slate-300/50 dark:border-slate-700/50 opacity-50 hover:opacity-75 cursor-pointer shadow-none"
      } ${className}`}
    >
      <RotateCcw
        size={15}
        className={`${isRegenerating ? "animate-spin" : ""} ${
          isCompletedToday ? "text-white" : "text-slate-400 dark:text-slate-500"
        }`}
      />
    </button>
  );
};
