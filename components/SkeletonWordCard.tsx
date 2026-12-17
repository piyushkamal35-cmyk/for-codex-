import React from 'react';

export const SkeletonWordCard: React.FC = () => {
  return (
    <div className="p-5 rounded-xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 animate-pulse">
      <div className="flex justify-between items-start mb-2">
        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
        <div className="h-5 w-5 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
      </div>
      <div className="flex justify-between items-end mt-4">
        <div className="space-y-3 w-full pr-4">
           <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
           <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
        </div>
        <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded-full shrink-0"></div>
      </div>
    </div>
  );
};
