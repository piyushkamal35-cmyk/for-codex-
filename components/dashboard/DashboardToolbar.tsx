import React from "react";
import { Search, PlayCircle, StopCircle, ListChecks, ArrowUpDown } from "lucide-react";
import { FilterType } from "../../types";

export type SortOption = "newest" | "alphabetical" | "oldest";

const FILTER_OPTIONS: FilterType[] = [
  FilterType.UNMASTERED,
  FilterType.MASTERED,
  FilterType.ALL,
];

const FILTER_LABELS: Record<FilterType, string> = {
  [FilterType.UNMASTERED]: "Unmastered",
  [FilterType.MASTERED]: "Mastered",
  [FilterType.ALL]: "All",
};

const SORT_META: Record<SortOption, { label: string; title: string }> = {
  newest: { label: "New", title: "Sorted by Newest First" },
  alphabetical: { label: "A-Z", title: "Sorted by A-Z (English)" },
  oldest: { label: "Old", title: "Sorted by Oldest First" },
};

interface DashboardToolbarProps {
  search: string;
  setSearch: (search: string) => void;
  filter: FilterType;
  setFilter: (filter: FilterType) => void;
  wordsCount: number;
  isPlayingAll: boolean;
  handlePlayAll: () => void;
  isMultiSelectMode: boolean;
  setIsMultiSelectMode: (mode: boolean) => void;
  sortBy: SortOption;
  onCycleSort: () => void;
}

export const DashboardToolbar: React.FC<DashboardToolbarProps> = ({
  search,
  setSearch,
  filter,
  setFilter,
  wordsCount,
  isPlayingAll,
  handlePlayAll,
  isMultiSelectMode,
  setIsMultiSelectMode,
  sortBy,
  onCycleSort,
}) => {
  const sortMeta = SORT_META[sortBy];
  const playAllTitle = isPlayingAll
    ? "Stop Playing"
    : new Date().getDay() === 0
      ? "Play All Words (Sunday Challenge 🌟)"
      : "Play All Words";

  return (
    <div className="flex flex-col gap-3 sm:gap-4 mb-6">
      <div className="relative w-full group">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-400 group-focus-within:text-indigo-500 dark:group-focus-within:text-indigo-400 transition-colors"
          size={19}
          strokeWidth={1.5}
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search words..."
          className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-white/80 dark:bg-slate-800/90 border border-slate-200/50 dark:border-slate-700 rounded-xl focus:border-slate-400 dark:focus:border-indigo-400 focus:ring-0 focus:outline-none dark:text-white dark:placeholder-slate-400 transition-shadow font-medium text-sm backdrop-blur-md shadow-xs hover:shadow-sm"
        />
      </div>

      <div className="w-full flex flex-wrap sm:flex-nowrap items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex flex-1 sm:flex-initial bg-white/60 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200/50 dark:border-slate-700 rounded-xl p-1 shadow-xs min-w-0">
          {FILTER_OPTIONS.map((ft) => (
            <button
              key={ft}
              onClick={() => setFilter(ft)}
              className={`flex-1 sm:flex-initial px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-200 ease-out capitalize text-center cursor-pointer truncate ${
                filter === ft
                  ? "bg-white dark:bg-indigo-600 text-slate-800 dark:text-white shadow-xs font-semibold"
                  : "text-slate-500 dark:text-slate-300 hover:text-slate-700 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/60"
              }`}
            >
              {FILTER_LABELS[ft]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 ml-auto sm:ml-0">
          <button
            onClick={handlePlayAll}
            disabled={wordsCount === 0}
            className={`btn-premium p-2 sm:px-3 sm:py-2 border ${
              isPlayingAll
                ? "bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-900/20 dark:border-rose-800"
                : "btn-secondary"
            } disabled:opacity-50 cursor-pointer`}
            title={playAllTitle}
          >
            {isPlayingAll ? (
              <StopCircle size={18} strokeWidth={1.7} />
            ) : (
              <PlayCircle size={18} strokeWidth={1.7} />
            )}
          </button>

          {!isMultiSelectMode && (
            <button
              onClick={() => setIsMultiSelectMode(true)}
              className="btn-premium btn-secondary p-2 sm:px-3 sm:py-2 cursor-pointer"
              title="Batch Selection"
            >
              <ListChecks size={18} strokeWidth={1.7} className="text-slate-500 dark:text-slate-400" />
            </button>
          )}

          <button
            onClick={onCycleSort}
            className="btn-premium btn-secondary p-2 sm:px-2.5 sm:py-2 cursor-pointer flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
            title={`${sortMeta.title} (Tap to change)`}
          >
            <ArrowUpDown
              size={16}
              strokeWidth={1.8}
              className="text-indigo-500 dark:text-indigo-400 shrink-0"
            />
            <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-wider font-mono">
              {sortMeta.label}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
