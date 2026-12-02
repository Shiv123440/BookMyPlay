import React from 'react';
import Link from 'next/link';
import { MapPin, Clock } from 'lucide-react';

export interface VenueItem {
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

export default function VenueCard({ turf }: { turf: VenueItem }) {
  const isDemo = turf.name.toLowerCase().includes('(demo)');
  const displayName = turf.name.replace(/\s*\(demo\)\s*/i, '').trim();

  return (
    <Link
      href={`/player/turfs/${turf.id}`}
      className="group flex flex-col bg-white rounded-[14px] border border-[#E2E8E3] hover:border-[#104D35] overflow-hidden transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#104D35]"
    >
      {/* Primary Visual: Venue Photograph */}
      <div className="relative aspect-[16/10] w-full bg-[#F6F8F6] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={turf.coverImage}
          alt={displayName}
          loading="lazy"
          className="h-full w-full object-cover object-center group-hover:scale-[1.03] motion-reduce:group-hover:scale-100 transition-transform duration-200"
        />
        {isDemo && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#082D20]/85 text-[#F5F8F5] text-[10px] font-semibold tracking-wide">
            Demo Venue
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="flex-1 flex flex-col justify-between p-4 space-y-3">
        <div className="space-y-1.5">
          {/* Venue Name & Hourly Rate */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-bold text-[#14221A] leading-snug line-clamp-2 group-hover:text-[#104D35] transition-colors">
              {displayName}
            </h3>
            <div className="text-right shrink-0">
              <span className="text-[15px] font-extrabold text-[#104D35] tabular-nums">
                ₹{turf.hourlyRateInr}
              </span>
              <span className="text-[11px] font-medium text-[#66736B]">/hr</span>
            </div>
          </div>

          {/* Location */}
          <p className="text-xs text-[#66736B] flex items-center gap-1.5 line-clamp-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#66736B]" />
            <span>
              {turf.address}, {turf.city}
            </span>
          </p>

          {/* Supported Sports & Hours */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#66736B]">
            <span className="font-medium text-[#14221A] line-clamp-1">
              {turf.sports.join(' · ')}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
              <Clock className="h-3 w-3" />
              {turf.openingTime} – {turf.closingTime}
            </span>
          </div>
        </div>

        {/* Single Prominent Lime-Green Select Slot Action */}
        <div className="pt-1">
          <span className="w-full inline-flex items-center justify-center rounded-xl bg-[#B6F45C] group-hover:bg-[#c5f876] group-active:scale-[0.98] motion-reduce:group-active:scale-100 text-[#102B20] font-bold text-xs sm:text-[13px] py-2.5 min-h-[44px] transition-all duration-150">
            Select Slot
          </span>
        </div>
      </div>
    </Link>
  );
}
