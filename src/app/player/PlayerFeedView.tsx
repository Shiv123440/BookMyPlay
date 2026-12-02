'use client';

import React, { useState, useMemo, useRef } from 'react';
import PlayerHeader from '@/components/player/PlayerHeader';
import ServiceSwitcher from '@/components/player/ServiceSwitcher';
import PlayerHero from '@/components/player/PlayerHero';
import VenueCard, { VenueItem } from '@/components/player/VenueCard';
import ComingSoonSection from '@/components/player/ComingSoonSection';
import MobileBottomNavigation from '@/components/player/MobileBottomNavigation';
import ProfileModal from '@/components/player/ProfileModal';
import { SERVICE_THEMES, ServiceId } from '@/components/player/serviceThemes';

const SPORTS_FILTERS = ['ALL', 'Football', 'Cricket', 'Badminton', 'Tennis', 'Basketball'];

type SortOption = 'recommended' | 'price-asc' | 'price-desc';

interface PlayerFeedViewProps {
  user: {
    id: string;
    phone: string;
    role: string;
    fullName: string;
    primarySport?: string | null;
  };
  turfs: VenueItem[];
  initialSport?: string;
}

const SERVICE_ORDER: ServiceId[] = ['rent-equipment', 'book-court', 'assemble-players'];

export default function PlayerFeedView({
  user,
  turfs,
  initialSport = 'ALL',
}: PlayerFeedViewProps) {
  const [activeService, setActiveService] = useState<ServiceId>('book-court');
  const [transitionDirection, setTransitionDirection] = useState<1 | -1>(1);
  const [hasSwitched, setHasSwitched] = useState<boolean>(false);
  const [selectedSport, setSelectedSport] = useState<string>(initialSport);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [profileOpen, setProfileOpen] = useState<boolean>(false);

  const venuesRef = useRef<HTMLDivElement>(null);

  const handleSelectService = (nextService: ServiceId) => {
    if (nextService === activeService) return;
    const prevIdx = SERVICE_ORDER.indexOf(activeService);
    const nextIdx = SERVICE_ORDER.indexOf(nextService);
    setTransitionDirection(nextIdx >= prevIdx ? 1 : -1);
    setHasSwitched(true);
    setActiveService(nextService);
  };

  const filteredTurfs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = turfs.filter((t) => {
      const matchesSport =
        selectedSport === 'ALL' ||
        t.sports.some((s) => s.toLowerCase() === selectedSport.toLowerCase());

      if (!matchesSport) return false;
      if (!q) return true;

      return (
        t.name.toLowerCase().includes(q) ||
        t.address.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q) ||
        t.sports.some((s) => s.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.hourlyRateInr - b.hourlyRateInr);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.hourlyRateInr - a.hourlyRateInr);
    }
    return list;
  }, [turfs, selectedSport, searchQuery, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    venuesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeTheme = SERVICE_THEMES[activeService];

  return (
    <div className="min-h-screen min-h-[100dvh] w-full flex flex-col bg-[#F6F8F6] pb-20 md:pb-0">
      {/* 1. Persistent Top Header */}
      <PlayerHeader user={user} onProfileClick={() => setProfileOpen(true)} />

      {/* 2. Mobile Service Switcher (directly under header, Swiggy-inspired sliding curved folder tab) */}
      <ServiceSwitcher
        activeService={activeService}
        onSelect={handleSelectService}
        variant="mobile"
      />

      {/* 3. Hero Section (full-width composition with preloaded photography & live search) */}
      <PlayerHero
        activeService={activeService}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        city="Raipur"
        transitionDirection={transitionDirection}
        hasSwitched={hasSwitched}
      />

      {/* 4. Desktop Service Switcher (directly under hero, merging into service content) */}
      <ServiceSwitcher
        activeService={activeService}
        onSelect={handleSelectService}
        variant="desktop"
      />

      {/* 5. Continuous Service-Themed Content Area (Mobile tinted, Desktop predominantly near-white) */}
      <main
        ref={venuesRef}
        style={{ '--service-bg': activeTheme.bgHex } as React.CSSProperties}
        className="flex-1 w-full bg-[var(--service-bg)] md:bg-[#FAFBF9] transition-[background-color] duration-[270ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      >
        <div
          key={activeService}
          className={`mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-5 sm:py-7 md:py-8 ${
            hasSwitched
              ? transitionDirection > 0
                ? 'animate-service-from-right'
                : 'animate-service-from-left'
              : ''
          }`}
        >
          {activeService === 'book-court' ? (
            <div className="space-y-5">
              {/* Section Header + Actual Count + Sort */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#14221A] tracking-tight">
                      Explore sports venues in Raipur
                    </h2>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white border border-[#E2E8E3] text-[#104D35] tabular-nums">
                      {filteredTurfs.length} {filteredTurfs.length === 1 ? 'Venue' : 'Venues'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#66736B] mt-0.5">
                    Find a court for your next game.
                  </p>
                </div>

                {/* Clean Sort Control */}
                <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
                  <label htmlFor="sort-venues" className="text-xs font-medium text-[#66736B]">
                    Sort by:
                  </label>
                  <select
                    id="sort-venues"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="rounded-lg bg-white border border-[#E2E8E3] px-3 py-2 text-xs font-semibold text-[#14221A] focus:outline-none focus:border-[#104D35] min-h-[38px]"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Clean Text-Based Sports Category Filters */}
              <div
                role="group"
                aria-label="Filter by sport"
                className="flex items-center gap-2 sports-filter-scroll"
              >
                {SPORTS_FILTERS.map((sp) => {
                  const active = selectedSport === sp;
                  return (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSelectedSport(sp)}
                      aria-pressed={active}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap min-h-[38px] transition-colors duration-150 shrink-0 ${
                        active
                          ? 'bg-[#104D35] text-white'
                          : 'bg-white text-[#14221A] border border-[#E2E8E3] hover:bg-[#F6F8F6]'
                      }`}
                    >
                      {sp === 'ALL' ? 'All Sports' : sp}
                    </button>
                  );
                })}
              </div>

              {/* Responsive Venue Grid (1 col mobile, 2 tablet, 3 laptop, 4 large desktop) */}
              {filteredTurfs.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E2E8E3] p-8 sm:p-12 text-center space-y-2.5">
                  <p className="text-sm font-bold text-[#14221A]">
                    No sports venues match your current filter.
                  </p>
                  <p className="text-xs text-[#66736B]">
                    Try clearing your search or selecting All Sports.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSport('ALL');
                      setSearchQuery('');
                    }}
                    className="mt-2 inline-flex items-center justify-center rounded-lg bg-[#B6F45C] hover:bg-[#c5f876] text-[#102B20] font-bold text-xs px-4 py-2.5 min-h-[44px]"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5">
                  {filteredTurfs.map((turf) => (
                    <VenueCard key={turf.id} turf={turf} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <ComingSoonSection
              service={activeService}
              onReturnToBookCourt={() => handleSelectService('book-court')}
            />
          )}
        </div>
      </main>

      {/* 6. Mobile Fixed Bottom Navigation */}
      <MobileBottomNavigation
        onOpenProfile={() => setProfileOpen(true)}
        profileOpen={profileOpen}
      />

      {/* 7. Profile Modal / Sheet */}
      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
      />
    </div>
  );
}
