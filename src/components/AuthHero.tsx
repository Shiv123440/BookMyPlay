import React from 'react';
import Image from 'next/image';

interface AuthHeroProps {
  className?: string;
}

export default function AuthHero({ className = '' }: AuthHeroProps) {
  return (
    <div
      data-testid="auth-hero"
      className={`relative w-full h-[27vh] h-[27dvh] min-h-[195px] max-h-[260px] md:h-full md:min-h-[560px] md:max-h-none overflow-hidden bg-[#17221B] select-none ${className}`}
    >
      {/* Clean, Bright Night Football Turf Photography — Zero Text Overlays */}
      <Image
        src="/images/auth-turf.webp"
        alt="Football turf with stadium floodlights at night"
        fill
        priority
        unoptimized
        className="object-cover object-center brightness-105 contrast-105"
      />

      {/* Seamless transition from turf photograph into #17221B content section */}
      <div
        aria-hidden="true"
        className="absolute inset-0 md:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(16, 24, 19, 0.05) 0%, rgba(16, 24, 19, 0.12) 55%, rgba(23, 34, 27, 0.78) 85%, #17221B 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16, 24, 19, 0.05) 0%, rgba(16, 24, 19, 0.15) 70%, rgba(23, 34, 27, 0.65) 100%)',
        }}
      />
    </div>
  );
}
