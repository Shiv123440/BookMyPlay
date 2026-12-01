import React from 'react';
import AuthHero from './AuthHero';
import BrandLogo from './BrandLogo';

interface AuthShellProps {
  children: React.ReactNode;
  heroTitle?: string;
  heroSubtitle?: string;
}

export default function AuthShell({
  children,
  heroTitle = 'Your next game awaits.',
  heroSubtitle = 'Play. Connect. Learn. Earn.',
}: AuthShellProps) {
  return (
    <div className="min-h-screen min-h-[100dvh] w-full bg-[#17221B] text-[#F5F8F5] flex flex-col lg:grid lg:grid-cols-12 pt-[env(safe-area-inset-top)] selection:bg-[#B6F45C] selection:text-[#102B20]">
      {/* Mobile/Tablet Top | Desktop (1024px+) Left 50-58% Split: Clean Turf Photograph */}
      <div className="lg:col-span-6 xl:col-span-7 min-w-0 relative">
        <AuthHero />
      </div>

      {/* Mobile/Tablet Bottom | Desktop (1024px+) Right 42-50% Split: Dark Forest-Green Content Section */}
      <div
        data-testid="auth-content"
        className="flex-1 min-w-0 lg:col-span-6 xl:col-span-5 bg-[#17221B] relative z-10 px-6 sm:px-8 lg:px-10 xl:px-14 pt-2 md:py-10 pb-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col justify-start md:justify-center items-center"
      >
        {/* Clipped Decorative Background Layer (prevents glow/SVG from exceeding container bounds) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* Subtle ambient forest-green lighting */}
          <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#126B42]/12 blur-3xl" />

          {/* Faint football pitch markings decorative background (~2.5% opacity) */}
          <svg
            viewBox="0 0 400 500"
            fill="none"
            className="h-full w-full max-w-full opacity-[0.025] text-[#F5F8F5]"
            preserveAspectRatio="xMidYMid slice"
          >
            <rect x="24" y="24" width="352" height="452" stroke="currentColor" strokeWidth="1.5" />
            <line x1="24" y1="250" x2="376" y2="250" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="200" cy="250" r="54" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="200" cy="250" r="3" fill="currentColor" />
            <rect x="115" y="24" width="170" height="68" stroke="currentColor" strokeWidth="1.5" />
            <rect x="115" y="408" width="170" height="68" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>

        {/* Readable Content Container (Full-width on mobile, max-w 440px on tablet & desktop) */}
        <div className="relative z-10 w-full min-w-0 max-w-[440px] flex flex-col justify-between animate-fadeIn">
          <div className="min-w-0">
            {/* Branding Section inside Dark Content Section */}
            <div className="mb-6 sm:mb-7">
              <div className="mb-3 sm:mb-3.5">
                <BrandLogo variant="horizontal" size="md" priority />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-[clamp(1.25rem,2vw,1.5rem)] font-bold text-[#F5F8F5] tracking-tight leading-snug">
                  <span className="sr-only">BookMyPlay — </span>
                  {heroTitle}
                </h1>
                <p className="text-xs sm:text-[13px] text-[#A9B9AD] font-medium leading-relaxed">
                  {heroSubtitle}
                </p>
              </div>
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
