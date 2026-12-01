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
      data-testid="auth-hero"
      className={`relative w-full h-[215px] sm:h-[235px] md:h-full md:min-h-[560px] overflow-hidden bg-[#101813] select-none ${className}`}
    >
      {/* Bright, High-Quality Night Football Turf Photography */}
      <Image
        src="/images/auth-turf.webp"
        alt="Football turf with stadium floodlights at night"
        fill
        priority
        unoptimized
        className="object-cover object-center brightness-105 contrast-105"
      />

      {/* Controlled dark overlay: keeps top floodlights/turf bright while blending bottom seamlessly into #101813 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16, 24, 19, 0.08) 0%, rgba(16, 24, 19, 0.25) 45%, rgba(16, 24, 19, 0.88) 85%, #101813 100%)',
        }}
      />

      {/* Branding text positioned towards the bottom-left of the hero banner */}
      <div className="absolute bottom-0 left-0 right-0 px-6 pb-5 md:p-7 z-10 flex flex-col justify-end text-left">
        <span className="text-xs font-bold text-[#B6F45C] tracking-wide inline-flex items-center gap-1.5 select-none">
          {badge}
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-[#F5F8F5] tracking-tight mt-1 leading-snug">
          <span className="sr-only">BookMyPlay — </span>
          {title}
        </h1>
        <p className="text-xs sm:text-[13px] text-[#A9B9AD] mt-0.5 font-medium leading-relaxed">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
