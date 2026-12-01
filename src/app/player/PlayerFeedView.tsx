'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, Clock, Package, Users } from 'lucide-react';
import PlayerServiceSelector from '@/components/PlayerServiceSelector';

interface TurfItem {
  id: string;
  name: string;
  address: string;
  city: string;
  sports: string[];
  hourlyRateInr: number;
  openingTime: string;
  closingTime: string;
  coverImage: string;
}

const SPORTS_FILTERS = ['ALL', 'Football', 'Cricket', 'Badminton', 'Tennis', 'Basketball'];

export default function PlayerFeedView({
  turfs,
  initialSport = 'ALL',
}: {
  turfs: TurfItem[];
  initialSport?: string;
}) {
  const [activeTab, setActiveTab] = useState<'book-court' | 'rent-equipment' | 'assemble-players'>('book-court');
  const [selectedSport, setSelectedSport] = useState<string>(initialSport);

  const filteredTurfs = turfs.filter((t) => {
    if (selectedSport === 'ALL') return true;
    return t.sports.some((s) => s.toLowerCase() === selectedSport.toLowerCase());
  });

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5">
      {/* 3-Pillar Service Selector (Swiggy inspired) */}
      <PlayerServiceSelector activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab)} />

      {/* 1. Tab: Rent Equipment (Placeholder) */}
      {activeTab === 'rent-equipment' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-sm">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600 mb-1">
            <Package className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Sports Equipment Rentals</h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Rent cricket kits, badminton racquets, footballs, and protective gear alongside your venue bookings or for personal play.
          </p>
          <div className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
            Launching in Phase 2 Marketplace Expansion
          </div>
        </div>
      )}

      {/* 2. Tab: Assemble Players (Placeholder) */}
      {activeTab === 'assemble-players' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-sm">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-1">
            <Users className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Assemble Teammates & Matches</h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Find local sports partners, create open matches, split turf reservation costs automatically, and discover competitive opponents.
          </p>
          <div className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
            Launching in Phase 3 Community Release
          </div>
        </div>
      )}

      {/* 3. Tab: Book Court (Active MVP Core) */}
      {activeTab === 'book-court' && (
        <div className="space-y-4">
          {/* Header & City */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-base font-bold text-slate-900">Available Sports Turfs</h1>
              <p className="text-xs text-slate-500">Verified courts in Raipur</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-700">
              {filteredTurfs.length} Found
            </span>
          </div>

          {/* Sport Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {SPORTS_FILTERS.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSelectedSport(sp)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap min-h-[36px] flex items-center transition-colors ${
                  selectedSport === sp
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {sp === 'ALL' ? 'All Sports' : sp}
              </button>
            ))}
          </div>

          {/* Turf List */}
          {filteredTurfs.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">No facilities found for {selectedSport}.</p>
              <p className="text-xs text-slate-500">Try selecting another sport category or view all sports.</p>
              <button
                type="button"
                onClick={() => setSelectedSport('ALL')}
                className="mt-2 text-xs font-semibold text-emerald-700 hover:underline min-h-[44px] flex items-center justify-center mx-auto"
              >
                View All Sports
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTurfs.map((turf) => (
                <Link
                  key={turf.id}
                  href={`/player/turfs/${turf.id}`}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:border-emerald-500 transition-all block group focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  {/* Photo Banner */}
                  <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={turf.coverImage}
                      alt={turf.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">
                      {turf.sports.slice(0, 2).map((s, idx) => (
                        <span key={idx} className="bg-slate-900/80 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-1">
                      <h2 className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-emerald-700 transition-colors">
                        {turf.name}
                      </h2>
                      <span className="text-sm font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                        ₹{turf.hourlyRateInr}<span className="text-[10px] font-normal text-slate-500">/hr</span>
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 flex items-center gap-1 line-clamp-1">
                      <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                      {turf.address}, {turf.city}
                    </p>

                    <div className="flex items-center justify-between text-xs text-slate-600 pt-1 border-t border-slate-100">
                      <span className="flex items-center gap-1 tabular-nums">
                        <Clock className="h-3 w-3 text-slate-400" />
                        {turf.openingTime} - {turf.closingTime}
                      </span>
                      <span className="font-semibold text-emerald-700 flex items-center gap-0.5">
                        Select Slot →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
