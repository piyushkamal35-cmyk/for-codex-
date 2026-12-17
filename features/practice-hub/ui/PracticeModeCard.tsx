import React from 'react';
import { ArrowRight, Layers, Zap, Clock, Star, Lock } from 'lucide-react';
import { PracticeModeConfig, PracticeModeId } from '../types';
import { BambooArt, WaveformArt, PineSilhouetteArt } from '../helpers/practiceBackgroundArt';

interface PracticeModeCardProps {
  config: PracticeModeConfig;
  isAvailable: boolean;
  disabledReason: string | null;
  onSelect: (modeId: PracticeModeId) => void;
}

interface ModeTheme {
  bgGradient: string;
  borderColor: string;
  iconBg: string;
  badgeStyle: string;
  subtitleColor: string;
  artColor: string;
  ArtComponent: React.FC<{ className?: string }>;
}

const MODE_THEMES: Record<PracticeModeId, ModeTheme> = {
  quiz: {
    bgGradient: 'bg-gradient-to-r from-[#171337] via-[#1a143f] to-[#120f29]',
    borderColor: 'border-purple-800/40 hover:border-purple-600/60',
    iconBg: 'bg-gradient-to-tr from-purple-600 to-indigo-500 shadow-[0_0_15px_rgba(168,85,247,0.4)]',
    badgeStyle: 'bg-purple-950/70 border-purple-600/40 text-purple-200',
    subtitleColor: 'text-purple-300/70',
    artColor: 'text-purple-400',
    ArtComponent: PineSilhouetteArt,
  },
  'swipe-mastery': {
    bgGradient: 'bg-gradient-to-r from-[#0b2022] via-[#0d282b] to-[#08181a]',
    borderColor: 'border-teal-800/40 hover:border-teal-600/60',
    iconBg: 'bg-gradient-to-tr from-teal-500 to-emerald-500 shadow-[0_0_15px_rgba(20,184,166,0.4)]',
    badgeStyle: 'bg-teal-950/70 border-teal-600/40 text-teal-200',
    subtitleColor: 'text-teal-300/70',
    artColor: 'text-teal-400',
    ArtComponent: BambooArt,
  },
  'match-pinyin': {
    bgGradient: 'bg-gradient-to-r from-[#0b1c35] via-[#0d2242] to-[#08152b]',
    borderColor: 'border-blue-800/40 hover:border-blue-600/60',
    iconBg: 'bg-gradient-to-tr from-blue-500 to-cyan-400 shadow-[0_0_15px_rgba(59,130,246,0.4)]',
    badgeStyle: 'bg-blue-950/70 border-blue-600/40 text-blue-200',
    subtitleColor: 'text-blue-300/70',
    artColor: 'text-cyan-400',
    ArtComponent: WaveformArt,
  },
};

export const PracticeModeCard: React.FC<PracticeModeCardProps> = ({
  config,
  isAvailable,
  disabledReason,
  onSelect,
}) => {
  const theme = MODE_THEMES[config.id];
  const { ArtComponent } = theme;

  const renderIcon = () => {
    switch (config.id) {
      case 'quiz':
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6 h-6 text-white"
            aria-hidden="true"
          >
            <path d="M15 4a4.5 4.5 0 0 0-7 3.8A3.5 3.5 0 0 0 5 11c0 2 1.5 3.5 3.5 3.5H9v2a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-2.5a4.5 4.5 0 0 0 2.5-4C16.5 8.5 16 7 15 4Z" />
            <path d="M19 2.5v3" />
            <path d="M20.5 4h-3" />
            <path d="M18 10v2" />
          </svg>
        );
      case 'swipe-mastery':
        return <Layers className="w-6 h-6 text-white" />;
      case 'match-pinyin':
      default:
        return <Zap className="w-6 h-6 text-white fill-white" />;
    }
  };

  const handleCardClick = () => {
    if (isAvailable) {
      onSelect(config.id);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      role="button"
      tabIndex={isAvailable ? 0 : -1}
      onKeyDown={(e) => {
        if (isAvailable && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect(config.id);
        }
      }}
      className={`relative group rounded-3xl p-5 sm:p-6 transition-all duration-300 border overflow-hidden text-left flex flex-col justify-between select-none shadow-xl ${
        theme.bgGradient
      } ${theme.borderColor} ${
        isAvailable
          ? 'cursor-pointer hover:shadow-2xl hover:scale-[1.01] active:scale-[0.99]'
          : 'opacity-65 cursor-not-allowed'
      }`}
    >
      <div className={`absolute right-0 top-0 bottom-0 w-1/2 pointer-events-none opacity-40 mix-blend-screen overflow-hidden ${theme.artColor}`}>
        <ArtComponent className="w-full h-full object-cover object-right" />
      </div>

      <div className="relative z-10 flex items-start justify-between gap-4 mb-5">
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl ${theme.iconBg} flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}
          >
            {renderIcon()}
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              {config.title}
            </h3>
            <p className={`text-[10px] sm:text-[11px] font-bold tracking-wider uppercase mt-0.5 ${theme.subtitleColor}`}>
              {config.category}
            </p>
          </div>
        </div>

        <span
          className={`text-[11px] font-semibold px-3 py-1 rounded-full border shadow-sm shrink-0 backdrop-blur-md ${theme.badgeStyle}`}
        >
          {config.badge}
        </span>
      </div>

      <div className="relative z-10 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
          <div className="flex items-center gap-1.5">
            <Clock size={13} className="text-slate-400" />
            <span>{config.durationEstimate}</span>
          </div>
          <span className="text-slate-600" aria-hidden="true">|</span>
          <div className="flex items-center gap-1.5 font-bold text-amber-400">
            <Star size={13} className="fill-amber-400 text-amber-400" />
            <span>+{config.xpReward} XP</span>
          </div>
        </div>

        {isAvailable ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(config.id);
            }}
            className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full bg-white hover:bg-slate-100 text-slate-950 text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 group-hover:gap-2 cursor-pointer"
          >
            <span>{config.actionLabel}</span>
            <ArrowRight size={14} className="stroke-[2.5]" />
          </button>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-950/50 border border-amber-800/40 px-3 py-1 rounded-full font-medium">
            <Lock size={12} />
            <span>{disabledReason}</span>
          </div>
        )}
      </div>
    </div>
  );
};
