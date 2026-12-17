import React from 'react';

export const BambooArt: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 200 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <rect x="140" y="0" width="6" height="120" fill="currentColor" fillOpacity="0.15" />
    <line x1="138" y1="35" x2="148" y2="35" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
    <line x1="138" y1="75" x2="148" y2="75" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
    <path d="M146 35 C 160 30, 185 36, 195 44 C 180 43, 160 41, 146 36 Z" fill="currentColor" fillOpacity="0.2" />
    <path d="M140 75 C 120 70, 100 78, 90 85 C 110 83, 128 80, 140 77 Z" fill="currentColor" fillOpacity="0.18" />

    <rect x="175" y="0" width="8" height="120" fill="currentColor" fillOpacity="0.18" />
    <line x1="173" y1="45" x2="185" y2="45" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
    <line x1="173" y1="90" x2="185" y2="90" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
    <path d="M175 45 C 155 38, 135 44, 120 52 C 142 49, 162 48, 175 47 Z" fill="currentColor" fillOpacity="0.22" />
    <path d="M183 90 C 195 86, 210 92, 220 98 C 205 96, 192 94, 183 91 Z" fill="currentColor" fillOpacity="0.2" />
  </svg>
);

export const WaveformArt: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 200 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path
      d="M10 90 Q 40 40 70 85 T 120 70 T 160 95 T 195 65"
      stroke="currentColor"
      strokeOpacity="0.18"
      strokeWidth="2"
      fill="none"
    />
    <path
      d="M30 100 Q 60 55 90 85 T 140 60 T 180 80 T 200 60"
      stroke="currentColor"
      strokeOpacity="0.28"
      strokeWidth="2"
      fill="none"
    />
    <path
      d="M60 110 Q 90 70 120 95 T 170 50 T 200 75"
      stroke="currentColor"
      strokeOpacity="0.15"
      strokeWidth="2"
      fill="none"
    />
    <rect x="155" y="65" width="3" height="40" rx="1.5" fill="currentColor" fillOpacity="0.16" />
    <rect x="165" y="45" width="3" height="60" rx="1.5" fill="currentColor" fillOpacity="0.25" />
    <rect x="175" y="30" width="3" height="75" rx="1.5" fill="currentColor" fillOpacity="0.32" />
    <rect x="185" y="55" width="3" height="50" rx="1.5" fill="currentColor" fillOpacity="0.22" />
    <rect x="195" y="70" width="3" height="35" rx="1.5" fill="currentColor" fillOpacity="0.15" />
  </svg>
);

export const PineSilhouetteArt: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 200 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path
      d="M60 120 L110 50 L140 85 L180 35 L210 120 Z"
      fill="currentColor"
      fillOpacity="0.1"
    />
    <path
      d="M170 120 Q165 90 175 60 Q180 40 185 20 Q188 40 195 60 Q200 90 198 120 Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <ellipse cx="165" cy="55" rx="18" ry="6" fill="currentColor" fillOpacity="0.22" />
    <ellipse cx="190" cy="45" rx="16" ry="5" fill="currentColor" fillOpacity="0.25" />
    <ellipse cx="170" cy="75" rx="22" ry="7" fill="currentColor" fillOpacity="0.2" />
    <ellipse cx="195" cy="65" rx="20" ry="6" fill="currentColor" fillOpacity="0.22" />
  </svg>
);
