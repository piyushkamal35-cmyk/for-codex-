import React from 'react';

type LogoSize = 'sm' | 'md' | 'lg';

interface VocabBotLogoProps {
  size?: LogoSize;
  showStatusDot?: boolean;
}

const LOGO_SIZE_CONFIG: Record<LogoSize, { containerClass: string; iconSize: number }> = {
  sm: { containerClass: 'w-8 h-8 rounded-xl', iconSize: 16 },
  md: { containerClass: 'w-10 h-10 rounded-2xl', iconSize: 20 },
  lg: { containerClass: 'w-12 h-12 rounded-2xl', iconSize: 24 },
};

export const VocabBotLogo: React.FC<VocabBotLogoProps> = ({
  size = 'md',
  showStatusDot = true,
}) => {
  const { containerClass, iconSize } = LOGO_SIZE_CONFIG[size];

  return (
    <div className="relative shrink-0">
      <div
        className={`${containerClass} bg-gradient-to-tr from-indigo-500 via-indigo-600 to-violet-600 shadow-[0_0_12px_rgba(99,102,241,0.35)] border border-indigo-300/30 flex items-center justify-center text-white`}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="drop-shadow-xs text-white"
          aria-hidden="true"
        >
          <path d="M12 2v3" strokeWidth="2" />
          <circle cx="12" cy="2" r="1" fill="currentColor" stroke="none" />
          <rect x="4" y="6" width="16" height="13" rx="4" fill="currentColor" fillOpacity="0.18" />
          <path d="M2 11v3" strokeWidth="2.5" />
          <path d="M22 11v3" strokeWidth="2.5" />
          <circle cx="9" cy="11.5" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="15" cy="11.5" r="1.5" fill="currentColor" stroke="none" />
          <path d="M9.5 15c.7.7 1.6 1 2.5 1s1.8-.3 2.5-1" strokeWidth="1.8" />
        </svg>
      </div>

      {showStatusDot && (
        <span className="absolute -top-1 -right-1 flex h-3 w-3 pointer-events-none">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-white dark:border-slate-900 shadow-xs"></span>
        </span>
      )}
    </div>
  );
};
