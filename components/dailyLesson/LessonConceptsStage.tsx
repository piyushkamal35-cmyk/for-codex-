import React from "react";
import { motion } from "motion/react";
import { Volume2, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { LessonContent } from "./types";

interface LessonConceptsStageProps {
  lesson: LessonContent;
  activeConceptIndex: number;
  setActiveConceptIndex: React.Dispatch<React.SetStateAction<number>>;
  playingHanzi: string | null;
  speak: (text: string, rate?: number) => void;
  onGoToPractice: () => void;
}

export const LessonConceptsStage: React.FC<LessonConceptsStageProps> = ({
  lesson,
  activeConceptIndex,
  setActiveConceptIndex,
  playingHanzi,
  speak,
  onGoToPractice,
}) => {
  const ex = lesson.examples[activeConceptIndex];
  const isPlaying = playingHanzi === ex?.hanzi;
  const maxIndex = Math.max(0, lesson.examples.length - 1);

  const handlePrevCard = () => {
    setActiveConceptIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextCard = () => {
    setActiveConceptIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  return (
    <motion.div
      key="concepts"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.35 }}
      className="flex-1 flex flex-col justify-between py-2 space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Concept Card {activeConceptIndex + 1} of {lesson.examples.length}
          </span>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Pronounce &amp; Study Structure
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {lesson.examples.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveConceptIndex(i)}
              className={`h-2 rounded-full transition-all ${
                activeConceptIndex === i
                  ? "w-6 bg-indigo-600 dark:bg-indigo-400"
                  : "w-2 bg-slate-300 dark:bg-slate-700"
              }`}
              aria-label={`Go to concept card ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {ex && (
        <motion.div
          key={activeConceptIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
          className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between relative overflow-hidden"
        >
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-wider mb-2">
                  {ex.hanzi}
                </h2>
                <p className="text-xl sm:text-2xl font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {ex.pinyin}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => speak(ex.hanzi, 0.85)}
                  className={`relative px-4 py-3 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all active:scale-95 border overflow-hidden ${
                    isPlaying
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-500/25 ring-2 ring-indigo-400/40"
                      : "bg-indigo-50 hover:bg-indigo-100 text-indigo-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-indigo-400 border-indigo-100 dark:border-slate-700"
                  }`}
                >
                  {isPlaying && (
                    <motion.span
                      initial={{ scale: 0.8, opacity: 0.8 }}
                      animate={{ scale: [1, 1.4, 1.7], opacity: [0.5, 0.2, 0] }}
                      transition={{ repeat: Infinity, duration: 1.1, ease: "easeOut" }}
                      className="absolute inset-0 rounded-2xl bg-white/20 pointer-events-none"
                    />
                  )}
                  <motion.div
                    animate={
                      isPlaying
                        ? {
                            scale: [1, 1.25, 0.95, 1.2, 1],
                            rotate: [0, -6, 6, -4, 4, 0],
                          }
                        : { scale: 1, rotate: 0 }
                    }
                    transition={{ repeat: Infinity, duration: 0.85, ease: "easeInOut" }}
                    className="relative z-10 flex items-center justify-center"
                  >
                    <Volume2 size={16} className={isPlaying ? "stroke-[2.5]" : ""} />
                  </motion.div>
                  <span className="relative z-10">
                    {isPlaying ? "Playing..." : "Listen (Normal)"}
                  </span>
                </button>
                <button
                  onClick={() => speak(ex.hanzi, 0.55)}
                  className="px-3 py-3 rounded-2xl font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-all active:scale-95"
                  title="Slow Pronunciation"
                >
                  🐢 Slow
                </button>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                English Meaning
              </span>
              <p className="text-lg sm:text-xl font-extrabold text-slate-800 dark:text-slate-200 mt-1">
                {ex.english}
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/50 dark:bg-slate-800/60 border border-indigo-100/80 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block mb-1">
                💡 Grammar &amp; Usage Breakdown
              </span>
              {ex.explanation}
            </div>
          </div>
        </motion.div>
      )}

      <div className="flex items-center justify-between pt-2">
        <button
          onClick={handlePrevCard}
          disabled={activeConceptIndex === 0}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
            activeConceptIndex === 0
              ? "opacity-30 cursor-not-allowed text-slate-400"
              : "bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
          }`}
        >
          <ChevronLeft size={16} /> Previous Card
        </button>

        {activeConceptIndex < maxIndex ? (
          <button
            onClick={handleNextCard}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-indigo-500/20 transition-all"
          >
            Next Card <ChevronRight size={16} />
          </button>
        ) : (
          <button
            onClick={onGoToPractice}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
          >
            Go to Practice Gym <ArrowRight size={16} />
          </button>
        )}
      </div>
    </motion.div>
  );
};
