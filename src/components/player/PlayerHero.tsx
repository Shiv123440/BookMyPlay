'use client';

import React from 'react';
import Image from 'next/image';
import { MapPin, Search, X } from 'lucide-react';
import { SERVICE_THEMES, ServiceId } from './serviceThemes';

interface PlayerHeroProps {
  activeService: ServiceId;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  city?: string;
  transitionDirection?: 1 | -1;
  hasSwitched?: boolean;
}

const HERO_SERVICES: ServiceId[] = ['rent-equipment', 'book-court', 'assemble-players'];

export default function PlayerHero({
  activeService,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  city = 'Raipur',
  transitionDirection = 1,
  hasSwitched = false,
}: PlayerHeroProps) {
  const theme = SERVICE_THEMES[activeService];

  const heroCopy: Record<ServiceId, { headline: string; sub: string }> = {
    'book-court': {
      headline: 'Find Your Next Game',
      sub: `Book sports turfs in ${city} and get playing in minutes.`,
    },
    'rent-equipment': {
      headline: 'Gear Up Before Kickoff',
      sub: `Quality racquets, kits, and footballs in ${city} — launching soon.`,
    },
    'assemble-players': {
      headline: 'Assemble Your Squad',
      sub: `Find local players and organize open matches in ${city} — launching soon.`,
    },
  };

  const copy = heroCopy[activeService];

  const enterAnimClass = hasSwitched
    ? transitionDirection > 0
      ? 'animate-service-from-right'
      : 'animate-service-from-left'
    : '';

  return (
    <section
      aria-label="Player discovery hero"
      style={{ backgroundColor: theme.bgHex }}
      className="relative w-full overflow-hidden transition-[background-color] duration-[270ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    >
      {/* Desktop Right-Side Full-Bleed Photography (all 3 images preloaded & crossfaded) */}
      <div className="hidden md:block md:absolute md:inset-y-0 md:right-0 md:w-[44%] lg:w-[45%] overflow-hidden">
        {HERO_SERVICES.map((id) => {
          const itemTheme = SERVICE_THEMES[id];
          const isCurrent = id === activeService;
          return (
            <Image
              key={id}
              src={itemTheme.heroImage}
              alt={itemTheme.heroAlt}
              fill
              priority
              unoptimized
              aria-hidden={!isCurrent}
              className={`object-cover object-center transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                isCurrent ? 'opacity-100 scale-100 z-[1]' : 'opacity-0 scale-[1.02] z-0 pointer-events-none'
              }`}
            />
          );
        })}
        {/* Smooth curved boundary merging into hero background + restrained lime-green accent */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 280"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 left-0 h-full w-20 lg:w-28 z-10"
        >
          <path
            d="M0,0 L112,0 Q28,140 0,280 Z"
            fill={theme.bgHex}
            className="transition-[fill] duration-[270ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          />
          <path
            d="M112,0 Q28,140 0,280"
            fill="none"
            stroke="#B6F45C"
            strokeWidth="4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Left Content Area (55–56% on desktop, aligned to shared container grid) */}
      <div className="relative z-20 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-4 md:py-0">
        <div className="md:min-h-[252px] lg:min-h-[268px] flex flex-col justify-center w-full md:w-[56%] lg:w-[55%] md:py-6 space-y-3 md:space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div key={activeService} className={`space-y-1 md:space-y-1.5 ${enterAnimClass}`}>
              <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#104D35]">
                PLAY. CONNECT. LEARN. EARN.
              </p>
              <h1 className="text-[clamp(1.375rem,2.8vw,2.25rem)] font-extrabold text-[#14221A] tracking-tight leading-[1.15]">
                {copy.headline}
              </h1>
              <p className="text-xs sm:text-sm text-[#4F5D54] max-w-md leading-relaxed">
                {copy.sub}
              </p>
            </div>

            {/* Mobile compact right-side sports thumbnail (preloaded & crossfaded) */}
            <div className="md:hidden relative h-20 w-24 shrink-0 rounded-xl overflow-hidden border border-[#E2E8E3]">
              {HERO_SERVICES.map((id) => {
                const itemTheme = SERVICE_THEMES[id];
                const isCurrent = id === activeService;
                return (
                  <Image
                    key={id}
                    src={itemTheme.heroImage}
                    alt={itemTheme.heroAlt}
                    fill
                    priority
                    unoptimized
                    aria-hidden={!isCurrent}
                    className={`object-cover object-center transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isCurrent ? 'opacity-100 scale-100 z-[1]' : 'opacity-0 scale-[1.03] z-0 pointer-events-none'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Search Bar (shown on Book Court) */}
          {activeService === 'book-court' && (
            <form
              onSubmit={onSearchSubmit}
              className="flex flex-row items-center gap-1.5 sm:gap-2 bg-white border border-[#DCE4DE] rounded-xl p-1 md:p-1.5 shadow-none md:shadow-sm max-w-xl"
            >
              {/* City Display (Desktop only; mobile omits Raipur row for compact single-row bar) */}
              <div className="hidden md:flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#14221A] border-r border-[#E2E8E3] shrink-0">
                <MapPin className="h-3.5 w-3.5 text-[#104D35]" />
                <span>{city}</span>
              </div>

              {/* Search Input */}
              <div className="relative flex-1 flex items-center min-w-0">
                <Search className="hidden md:block h-4 w-4 text-[#66736B] ml-2 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search turfs, areas or sports"
                  aria-label="Search turfs, areas or sports"
                  className="w-full bg-transparent px-3 md:px-2.5 py-2 text-sm text-[#14221A] placeholder:text-[#66736B] focus:outline-none min-h-[40px] min-w-0"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="p-1.5 text-[#66736B] hover:text-[#14221A] rounded-md shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Compact Icon-Only Search CTA on Mobile, Full Text CTA on Desktop */}
              <button
                type="submit"
                aria-label="Search"
                className="rounded-[10px] md:rounded-lg bg-[#B6F45C] hover:bg-[#c5f876] active:scale-[0.97] motion-reduce:active:scale-100 text-[#102B20] font-bold text-xs sm:text-sm w-[44px] md:w-auto px-0 md:px-5 h-[44px] flex items-center justify-center transition-colors duration-150 shrink-0"
              >
                <Search className="h-4 w-4 md:hidden stroke-[2.25]" aria-hidden="true" />
                <span className="hidden md:inline">Search</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
