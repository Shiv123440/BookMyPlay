'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, MapPin, CheckCircle2, ArrowRight } from 'lucide-react';
import PlayerBookingCancelAction from './PlayerBookingCancelAction';

export interface PlayerBookingItem {
  id: string;
  turfId: string;
  turfName: string;
  turfAddress: string;
  turfCity: string;
  coverImage: string;
  sports: string[];
  bookingDate: string; // YYYY-MM-DD
  startTime: string;   // HH:MM
  endTime: string;     // HH:MM
  hourlyRateInr: number;
  totalAmountInr: number;
  status: string;      // 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED'
  rejectionReason?: string | null;
}

type BookingCategory = 'upcoming' | 'pending' | 'past' | 'all';

interface PlayerBookingsClientProps {
  bookings: PlayerBookingItem[];
  showSuccessBanner?: boolean;
  istNowDate: string; // YYYY-MM-DD in Asia/Kolkata
  istNowTime: string; // HH:MM in Asia/Kolkata
}

function isFutureOrOngoing(
  bookingDate: string,
  endTime: string,
  istNowDate: string,
  istNowTime: string
): boolean {
  if (bookingDate > istNowDate) return true;
  if (bookingDate < istNowDate) return false;
  return endTime >= istNowTime;
}

function formatDisplayDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const [y, m, d] = parts;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export default function PlayerBookingsClient({
  bookings,
  showSuccessBanner = false,
  istNowDate,
  istNowTime,
}: PlayerBookingsClientProps) {
  const [activeTab, setActiveTab] = useState<BookingCategory>(
    showSuccessBanner ? 'pending' : 'upcoming'
  );

  const categorized = useMemo(() => {
    const upcoming: PlayerBookingItem[] = [];
    const pending: PlayerBookingItem[] = [];
    const past: PlayerBookingItem[] = [];

    for (const b of bookings) {
      if (b.status === 'PENDING') {
        pending.push(b);
      } else if (b.status === 'ACCEPTED') {
        if (isFutureOrOngoing(b.bookingDate, b.endTime, istNowDate, istNowTime)) {
          upcoming.push(b);
        } else {
          past.push(b);
        }
      }
    }

    return {
      upcoming,
      pending,
      past,
      all: bookings,
    };
  }, [bookings, istNowDate, istNowTime]);

  const displayedBookings = categorized[activeTab];

  const tabs: { id: BookingCategory; label: string; count: number }[] = [
    { id: 'upcoming', label: 'Upcoming', count: categorized.upcoming.length },
    { id: 'pending', label: 'Pending', count: categorized.pending.length },
    { id: 'past', label: 'Past', count: categorized.past.length },
    { id: 'all', label: 'All bookings', count: categorized.all.length },
  ];

  const emptyCopy: Record<BookingCategory, { title: string; desc: string }> = {
    upcoming: {
      title: 'No upcoming bookings',
      desc: 'Find a sports venue and plan your next game.',
    },
    pending: {
      title: 'No pending requests',
      desc: 'You have no booking requests awaiting owner acceptance.',
    },
    past: {
      title: 'No past bookings',
      desc: 'Your elapsed accepted bookings will appear here.',
    },
    all: {
      title: 'No bookings yet',
      desc: 'Find a sports venue and plan your next game.',
    },
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-6 sm:py-8 space-y-6">
      {/* Compact Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8E3] pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#14221A] tracking-tight">
            My bookings
          </h1>
          <p className="text-xs sm:text-sm text-[#66736B]">
            Manage your games and track your booking requests.
          </p>
        </div>

        {/* Compact Summary Counts (Real Data) */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-white border border-[#E2E8E3] text-xs">
            <span className="text-[#66736B]">Upcoming: </span>
            <span className="font-bold text-[#104D35] tabular-nums">{categorized.upcoming.length}</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white border border-[#E2E8E3] text-xs">
            <span className="text-[#66736B]">Pending: </span>
            <span className="font-bold text-amber-700 tabular-nums">{categorized.pending.length}</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white border border-[#E2E8E3] text-xs">
            <span className="text-[#66736B]">Past: </span>
            <span className="font-bold text-[#14221A] tabular-nums">{categorized.past.length}</span>
          </div>
        </div>
      </div>

      {/* Submission Success Banner */}
      {showSuccessBanner && (
        <div className="p-4 bg-[#EDF6EC] border border-[#104D35]/20 rounded-xl text-xs sm:text-sm text-[#14221A] flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#104D35] mt-0.5" />
          <div className="space-y-0.5">
            <strong className="font-bold block text-[#104D35]">
              Booking Request Sent
            </strong>
            <span className="text-[#4F5D54]">
              Your request is currently <strong>Pending</strong> and awaiting owner acceptance. It is not confirmed until accepted by the facility owner.
            </span>
          </div>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Booking categories"
        className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap min-h-[42px] flex items-center gap-2 transition-colors duration-150 shrink-0 ${
                isActive
                  ? 'bg-[#0E3F2C] text-white'
                  : 'bg-white text-[#14221A] border border-[#E2E8E3] hover:bg-[#F6F8F6]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                  isActive ? 'bg-white/15 text-white' : 'bg-[#F6F8F6] text-[#66736B]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bookings List or Empty State */}
      {displayedBookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8E3] p-8 sm:p-12 text-center space-y-3">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#EDF6EC] text-[#104D35] mx-auto">
            <Calendar className="h-6 w-6" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[#14221A]">
            {emptyCopy[activeTab].title}
          </h2>
          <p className="text-xs sm:text-sm text-[#66736B] max-w-sm mx-auto">
            {emptyCopy[activeTab].desc}
          </p>
          <div className="pt-2">
            <Link
              href="/player"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B6F45C] hover:bg-[#c5f876] text-[#102B20] font-bold text-xs sm:text-sm px-5 py-2.5 min-h-[44px] transition-colors"
            >
              Explore venues
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {displayedBookings.map((b) => {
            const isElapsedAccepted =
              b.status === 'ACCEPTED' &&
              !isFutureOrOngoing(b.bookingDate, b.endTime, istNowDate, istNowTime);

            return (
              <article
                key={b.id}
                className="bg-white rounded-2xl border border-[#E2E8E3] p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4 md:gap-6"
              >
                {/* Left: Venue Photograph */}
                <div className="relative w-full md:w-48 lg:w-52 aspect-[16/10] rounded-xl overflow-hidden bg-[#F6F8F6] border border-[#E2E8E3] shrink-0">
                  <img
                    src={b.coverImage || '/images/player-hero-football.webp'}
                    alt={b.turfName}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Center: Venue & Scheduling Details */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-[#14221A] tracking-tight truncate">
                        {b.turfName}
                      </h2>
                      <span className="text-[11px] font-mono text-[#66736B] bg-[#F6F8F6] px-2 py-0.5 rounded border border-[#E2E8E3]">
                        #{b.id.slice(0, 8).toUpperCase()}
                      </span>
                    </div>

                    <p className="text-xs text-[#66736B] flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#104D35]" />
                      <span className="truncate">
                        {b.turfAddress}, {b.turfCity}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#14221A] pt-1">
                    <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
                      <Calendar className="h-3.5 w-3.5 text-[#104D35]" />
                      {formatDisplayDate(b.bookingDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[#104D35]" />
                      {b.startTime} – {b.endTime}
                    </span>
                    {b.sports.length > 0 && (
                      <span className="text-[#66736B]">
                        {b.sports.slice(0, 3).join(' · ')}
                      </span>
                    )}
                  </div>

                  {b.status === 'PENDING' && (
                    <p className="text-xs text-amber-800 bg-amber-50/70 border border-amber-200/70 rounded-lg px-3 py-1.5 inline-block">
                      Awaiting owner acceptance — this request is not confirmed yet.
                    </p>
                  )}

                  {b.status === 'REJECTED' && b.rejectionReason && (
                    <p className="text-xs text-rose-700">
                      Reason: {b.rejectionReason}
                    </p>
                  )}
                </div>

                {/* Right: Status, Recorded Price, & Existing Cancel Action */}
                <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2.5 pt-3 md:pt-0 border-t md:border-t-0 md:border-l border-[#E2E8E3] md:pl-6 md:min-w-[180px] shrink-0">
                  <div>
                    {b.status === 'ACCEPTED' && (
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 inline-block">
                        {isElapsedAccepted ? 'Accepted · Past' : 'Accepted'}
                      </span>
                    )}
                    {b.status === 'PENDING' && (
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 inline-block">
                        Pending
                      </span>
                    )}
                    {b.status === 'REJECTED' && (
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200 inline-block">
                        Rejected
                      </span>
                    )}
                    {b.status === 'CANCELLED' && (
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200 inline-block">
                        Cancelled
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-base font-extrabold text-[#14221A] tabular-nums">
                      ₹{b.totalAmountInr}
                    </p>
                    <p className="text-[11px] text-[#66736B] tabular-nums">
                      ₹{b.hourlyRateInr}/hr · Payable at venue
                    </p>
                  </div>

                  {b.status === 'PENDING' && (
                    <div className="md:mt-1">
                      <PlayerBookingCancelAction bookingId={b.id} />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
