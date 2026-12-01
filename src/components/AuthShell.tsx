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
    <div className="min-h-screen min-h-[100dvh] w-full bg-[#101813] text-[#F5F8F5] flex flex-col justify-start md:justify-center md:items-center md:p-6 lg:p-8 pt-[env(safe-area-inset-top)] selection:bg-[#B6F45C] selection:text-[#102B20]">
      {/* Mobile: Edge-to-edge full-width immersive flow | Desktop/Tablet: Split-screen card */}
      <div className="w-full flex-1 md:flex-initial md:max-w-[880px] md:rounded-3xl md:border md:border-[#2A3A30] md:bg-[#17221B] md:shadow-2xl md:overflow-hidden flex flex-col md:grid md:grid-cols-12">
        {/* Top (Mobile) / Left (Desktop) Clean Turf Photograph */}
        <div className="md:col-span-5 relative">
          <AuthHero />
        </div>

        {/* Bottom (Mobile) / Right (Desktop) Dark Content Section */}
        <div
          data-testid="auth-content"
          className="flex-1 md:col-span-7 bg-[#17221B] relative z-10 px-6 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:p-8 flex flex-col justify-between overflow-hidden"
        >
          {/* Subtle ambient forest-green lighting */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#126B42]/12 blur-3xl"
          />

          {/* Faint football pitch markings decorative background (~2.5% opacity for crisp readability) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 500"
            fill="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.025] text-[#F5F8F5]"
            preserveAspectRatio="xMidYMid slice"
          >
            <rect x="24" y="24" width="352" height="452" stroke="currentColor" strokeWidth="1.5" />
            <line x1="24" y1="250" x2="376" y2="250" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="200" cy="250" r="54" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="200" cy="250" r="3" fill="currentColor" />
            <rect x="115" y="24" width="170" height="68" stroke="currentColor" strokeWidth="1.5" />
            <rect x="115" y="408" width="170" height="68" stroke="currentColor" strokeWidth="1.5" />
          </svg>

          {/* Content Wrapper */}
          <div className="relative z-10 flex-1 flex flex-col justify-between animate-fadeIn">
            <div>
              {/* Relocated Branding Section inside Dark Content Section */}
              <div className="mb-6 sm:mb-7">
                <div className="mb-3 sm:mb-3.5">
                  <BrandLogo variant="horizontal" size="md" priority />
                </div>
                <div className="space-y-1.5">
                  <h1 className="text-xl sm:text-2xl font-bold text-[#F5F8F5] tracking-tight leading-snug">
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
    </div>
  );
}
