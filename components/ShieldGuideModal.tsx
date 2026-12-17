import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Shield,
  Flame,
  Award,
  Sparkles,
  Dice5,
  CheckCircle2,
  Zap,
  Clock,
} from 'lucide-react';

interface ShieldGuideModalProps {
  onClose: () => void;
  shields: number;
  streak: number;
}

interface EarningMethod {
  title: string;
  description: React.ReactNode;
  badge: string;
  icon: React.ReactNode;
  cardClassName: string;
  titleClassName: string;
  iconBgClassName: string;
  badgeClassName: string;
}

const EARNING_METHODS: EarningMethod[] = [
  {
    title: 'Every 10-Day Milestone',
    description: (
      <>
        Hit Day 10, 20, 30, 40, etc. to automatically receive{' '}
        <strong>+1 Shield Point</strong> each time.
      </>
    ),
    badge: 'Reward: +1 Shield 🛡️',
    icon: <Award size={18} />,
    cardClassName:
      'bg-slate-50 dark:bg-slate-800/60 border-slate-200/70 dark:border-slate-700/70',
    titleClassName: 'text-indigo-600 dark:text-indigo-400',
    iconBgClassName: 'bg-indigo-100 dark:bg-indigo-950/60',
    badgeClassName:
      'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60',
  },
  {
    title: '50 & 100-Day Super Tiers',
    description: (
      <>
        Reaching <strong>50 days</strong> grants <strong>+3 Shields</strong>, and
        reaching <strong>100 days</strong> rewards <strong>+5 Shields</strong>!
      </>
    ),
    badge: 'Bonus: +3 & +5 Shields 🛡️',
    icon: <Sparkles size={18} />,
    cardClassName:
      'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200/70 dark:border-amber-900/40',
    titleClassName: 'text-amber-700 dark:text-amber-400',
    iconBgClassName: 'bg-amber-100 dark:bg-amber-900/40',
    badgeClassName:
      'text-amber-700 dark:text-amber-400 bg-amber-100/80 dark:bg-amber-900/40',
  },
  {
    title: 'Random Lucky Drops',
    description:
      'While building your streak (between Day 1 and 10), completing your daily goals has a random chance to drop bonus shield points!',
    badge: 'Chance: Random Lucky Drop 🎲',
    icon: <Dice5 size={18} />,
    cardClassName:
      'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/40',
    titleClassName: 'text-emerald-700 dark:text-emerald-400',
    iconBgClassName: 'bg-emerald-100 dark:bg-emerald-900/40',
    badgeClassName:
      'text-emerald-700 dark:text-emerald-400 bg-emerald-100/80 dark:bg-emerald-900/40',
  },
  {
    title: 'Daily Triple Goal',
    description:
      'Completing all 3 daily tasks every day progresses your streak towards your next milestone.',
    badge: 'Condition: Complete 3 Daily Tasks',
    icon: <Zap size={18} />,
    cardClassName:
      'bg-purple-50/70 dark:bg-purple-950/20 border-purple-200/70 dark:border-purple-900/40',
    titleClassName: 'text-purple-700 dark:text-purple-400',
    iconBgClassName: 'bg-purple-100 dark:bg-purple-900/40',
    badgeClassName:
      'text-purple-700 dark:text-purple-400 bg-purple-100/80 dark:bg-purple-900/40',
  },
];

const DAILY_STEPS = [
  {
    step: 1,
    title: 'Complete 1 Daily Lesson',
    description: 'Tap the Daily Lesson banner and finish the interactive bite-sized lesson.',
  },
  {
    step: 2,
    title: 'Practice 10 Words with AI Pronunciation',
    description:
      'Click on words and speak aloud into the microphone to receive instant tone coaching.',
  },
  {
    step: 3,
    title: 'Play All (Audio Immersion)',
    description: 'Tap the “Play All” button to listen through your active vocabulary list.',
  },
];

export const ShieldGuideModal: React.FC<ShieldGuideModalProps> = ({
  onClose,
  shields,
  streak,
}) => {
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-md animate-fade-in overscroll-none"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 14 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0, y: 14 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-[2.2rem] shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-100 dark:bg-cyan-950/70 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold">
              <Shield size={18} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight">
                Shield Points Guide
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Everything you need to know about streak protection
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-7 scrollbar-hide overscroll-contain">
          <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-purple-500/10 border border-cyan-200/60 dark:border-cyan-800/40 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500 text-white flex items-center justify-center shadow-md shadow-cyan-500/30">
                <Shield size={24} />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Your Available Armor
                </span>
                <h3 className="text-2xl font-black text-slate-900 dark:text-slate-50 leading-tight">
                  {shields} {shields === 1 ? 'Shield Point' : 'Shield Points'}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 px-3.5 py-2 rounded-xl border border-slate-200/60 dark:border-slate-700/60 shadow-2xs">
              <Flame size={16} className="text-orange-500" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Current Streak: {streak} {streak === 1 ? 'day' : 'days'}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/50">
              Overview
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
              What are Shield Points and why do they matter?
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              Consistency is the single most important factor when mastering Mandarin. However,
              unexpected trips, busy schedules, or emergencies happen.{' '}
              <strong>Shield Points (🛡️)</strong> act as automatic insurance for your streak. If
              you miss a full day of practice, a shield is consumed automatically behind the scenes
              to bridge the gap and keep your streak alive!
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              How to Acquire Shield Points
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {EARNING_METHODS.map((method) => (
                <div
                  key={method.title}
                  className={`p-4 rounded-2xl border space-y-2 ${method.cardClassName}`}
                >
                  <div className={`flex items-center gap-2.5 ${method.titleClassName}`}>
                    <div className={`p-2 rounded-xl ${method.iconBgClassName}`}>{method.icon}</div>
                    <span className="font-bold text-sm">{method.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {method.description}
                  </p>
                  <div
                    className={`inline-block text-[11px] font-bold px-2.5 py-1 rounded-lg ${method.badgeClassName}`}
                  >
                    {method.badge}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-4">
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Clock size={16} className="text-indigo-500" />
              <span>The 3-Step Daily Routine to Build Streaks & Earn Shields</span>
            </h4>

            <div className="space-y-3">
              {DAILY_STEPS.map(({ step, title, description }) => (
                <div key={step} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    {step}
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-slate-800 dark:text-slate-200">{title}</h5>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              How Shield Protection Works
            </h4>

            <div className="p-4 rounded-2xl bg-cyan-50/60 dark:bg-cyan-950/20 border border-cyan-200/70 dark:border-cyan-900/40 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed space-y-2">
              <div className="flex items-center gap-2 font-bold text-cyan-800 dark:text-cyan-300">
                <CheckCircle2 size={16} />
                <span>100% Automatic Recovery</span>
              </div>
              <p>
                If you miss a day, you don&apos;t need to fill out forms or press buttons. When you
                return, the system automatically uses 1 Shield for each day missed (if you have
                enough shields), and backfills your calendar so your flame continues glowing!
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 px-6 border-t border-slate-100 dark:border-slate-800 shrink-0 bg-slate-50/50 dark:bg-slate-900/50 flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/25 transition-all active:scale-95 cursor-pointer"
          >
            Got it, Let&apos;s Learn!
          </button>
        </div>
      </motion.div>
    </div>
  );
};
