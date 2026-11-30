import React from 'react';
import Image from 'next/image';

interface AuthHeroProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  className?: string;
}

export default function AuthHero({
  title = 'Your next game awaits.',
  subtitle = 'Play. Connect. Learn. Earn.',
  badge = 'BookMyPlay',
  className = '',
}: AuthHeroProps) {
  return (
    <div
      className={`relative w-full h-[185px] sm:h-[200px] overflow-hidden rounded-t-3xl bg-[#102B20] select-none ${className}`}
    >
      {/* Real High-Quality Night Football Turf Photography */}
      <Image
        src="/images/auth-turf.webp"
        alt="Football turf with stadium floodlights at night"
        fill
        priority
        unoptimized
        className="object-cover object-center"
      />

      {/* Subtle dark green-to-transparent gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0F1612] via-[#102B20]/75 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-transparent" />

      {/* Branding text positioned towards the bottom-left of the hero banner */}
      <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 z-10 flex flex-col justify-end text-left">
        <span className="text-xs font-bold text-[#A3E635] tracking-wide inline-flex items-center gap-1.5 select-none">
          {badge}
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1 leading-snug">
          <span className="sr-only">BookMyPlay — </span>
          {title}
        </h1>
        <p className="text-xs text-slate-300/90 mt-0.5 font-medium leading-relaxed">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
