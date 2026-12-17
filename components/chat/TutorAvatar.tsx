import React, { useId } from 'react';

interface TutorAvatarProps {
  size?: number;
  className?: string;
}

export const TutorAvatar: React.FC<TutorAvatarProps> = ({ size = 36, className = '' }) => {
  const gradientId = useId();

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-full overflow-hidden shrink-0 shadow-sm border border-rose-300/40 dark:border-rose-400/30 bg-gradient-to-b from-rose-100 to-rose-200 dark:from-rose-950/60 dark:to-purple-950/60 flex items-center justify-center select-none ${className}`}
      aria-label="Language Partner Avatar"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <circle cx="32" cy="32" r="32" fill={`url(#${gradientId})`} />

        <path
          d="M18 30C18 20 23 13 32 13C41 13 46 20 46 30C46 38 46 44 48 48C43 49 42 43 42 43C42 43 40 47 32 47C24 47 22 43 22 43C22 43 21 49 16 48C18 44 18 38 18 30Z"
          fill="#3B252C"
        />

        <path
          d="M18 56C19 49 25 45 32 45C39 45 45 49 46 56C46 59 18 59 18 56Z"
          fill="#F472B6"
        />
        <path
          d="M27 45L32 50L37 45C37 45 34 46.5 32 46.5C30 46.5 27 45 27 45Z"
          fill="#FDF2F8"
        />

        <path d="M28 41H36V46H28V41Z" fill="#FCD5BD" />

        <ellipse cx="32" cy="32" rx="12" ry="12.5" fill="#FFE0CC" />

        <path
          d="M20 28C21 21 26 17 32 17C38 17 43 21 44 28C41 24 37 25 35 25C33 25 31 23 28 24C25 25 22 25 20 28Z"
          fill="#3B252C"
        />
        <path d="M20 28C20 33 21 37 22 39C21 36 21 32 21 28H20Z" fill="#3B252C" />
        <path d="M44 28C44 33 43 37 42 39C43 36 43 32 43 28H44Z" fill="#3B252C" />

        <circle cx="23" cy="23" r="3" fill="#FB7185" />
        <circle cx="23" cy="23" r="1.2" fill="#FEF08A" />

        <ellipse cx="27.5" cy="32" rx="1.5" ry="2" fill="#2E1065" />
        <circle cx="28" cy="31.2" r="0.6" fill="#FFFFFF" />
        <ellipse cx="36.5" cy="32" rx="1.5" ry="2" fill="#2E1065" />
        <circle cx="37" cy="31.2" r="0.6" fill="#FFFFFF" />

        <ellipse cx="25" cy="35" rx="2" ry="1" fill="#FDA4AF" opacity="0.6" />
        <ellipse cx="39" cy="35" rx="2" ry="1" fill="#FDA4AF" opacity="0.6" />

        <path
          d="M29.5 36C30.5 38 33.5 38 34.5 36"
          stroke="#9F1239"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        <defs>
          <linearGradient id={gradientId} x1="32" y1="0" x2="32" y2="64" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FDE2E4" />
            <stop stopColor="#E2E8F0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};
