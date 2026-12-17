import React from 'react';
import { SkeletonWordCard } from './SkeletonWordCard';

export const SkeletonAppShell: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8 flex flex-col gap-6">
          <div className="flex justify-between items-center w-full">
            <div>
              <div className="h-8 w-40 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse mb-2" />
              <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-md animate-pulse" />
            </div>
            <div className="w-12 h-12 bg-slate-200 dark:bg-slate-800 rounded-full animate-pulse" />
          </div>

          <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-800 p-3 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
            {Array.from({ length: 3 }, (_, i) => (
              <div
                key={i}
                className="h-8 w-24 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse"
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {Array.from({ length: 3 }, (_, i) => (
              <div
                key={i}
                className="h-8 w-32 bg-slate-200 dark:bg-slate-800 rounded-full animate-pulse"
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 w-full">
            {Array.from({ length: 3 }, (_, i) => (
              <div
                key={i}
                className="h-12 w-full bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"
              />
            ))}
          </div>
        </header>

        <div className="mb-8">
          <div className="h-14 w-full bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="h-10 flex-1 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
          <div className="h-10 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }, (_, i) => (
            <SkeletonWordCard key={i} />
          ))}
        </div>
      </div>
    </div>
  );
};
