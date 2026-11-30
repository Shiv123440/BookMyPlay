import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'brand';
  size?: 'sm' | 'md' | 'lg';
}

export default function BookMyPlayLogo({
  className = '',
  variant = 'brand',
  size = 'md',
}: LogoProps) {
  const iconSizes = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-10 w-10',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const isDark = variant === 'dark';

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      {/* Sports Turf Field Emblem */}
      <div
        className={`${iconSizes[size]} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#126B42] to-[#102B20] text-white shadow-sm ring-1 ring-emerald-500/20`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4/6 w-4/6 text-[#A3E635]"
        >
          {/* Outer pitch boundary */}
          <rect x="3" y="3" width="18" height="18" rx="3" strokeWidth="1.75" />
          {/* Halfway line */}
          <line x1="3" y1="12" x2="21" y2="12" strokeWidth="1.5" />
          {/* Center circle */}
          <circle cx="12" cy="12" r="3.5" strokeWidth="1.5" />
          {/* Play glyph in center */}
          <polygon
            points="11,10.5 14,12 11,13.5"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      </div>

      {/* Typography */}
      <span className={`${textSizes[size]} font-extrabold tracking-tight`}>
        <span className={isDark ? 'text-white' : 'text-[#17211B]'}>BookMy</span>
        <span className="text-[#126B42] dark:text-[#A3E635]">Play</span>
      </span>
    </div>
  );
}
