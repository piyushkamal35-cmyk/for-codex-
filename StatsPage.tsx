import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BarChart3, Sparkles, X, Clock } from 'lucide-react';

export const StatsPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-6 lg:p-8 flex flex-col justify-between selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      <div
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-25 dark:opacity-40"
        style={{
          background:
            'radial-gradient(500px circle at 90% 0%, rgba(99, 102, 241, 0.25), transparent 70%), radial-gradient(450px circle at 0% 40%, rgba(16, 185, 129, 0.2), transparent 70%), radial-gradient(500px circle at 75% 100%, rgba(168, 85, 247, 0.2), transparent 70%)',
        }}
      />

      <div className="w-full max-w-5xl mx-auto flex justify-end relative z-20 mb-auto">
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="Back to Dashboard"
          title="Close"
          className="w-10 h-10 rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-all active:scale-95 border border-slate-200 dark:border-slate-700 shadow-md flex items-center justify-center cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <div className="max-w-2xl mx-auto w-full space-y-6 relative z-10 my-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-8 sm:p-12 text-center shadow-xl space-y-6"
        >
          <div className="relative mx-auto w-20 h-20 rounded-3xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <BarChart3 size={38} strokeWidth={2.2} />
            <div className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center text-xs font-black shadow-md">
              <Sparkles size={14} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 text-xs font-bold border border-indigo-200 dark:border-indigo-800">
              <Clock size={13} />
              <span>Feature In Progress</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Coming Soon
            </h1>
          </div>
        </motion.div>
      </div>

      <div className="w-full max-w-5xl mx-auto relative z-20 mt-auto pointer-events-none opacity-0 select-none">
        <span className="text-xs">&nbsp;</span>
      </div>
    </div>
  );
};

export default StatsPage;
