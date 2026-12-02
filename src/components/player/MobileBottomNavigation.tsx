'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, User } from 'lucide-react';

interface MobileBottomNavigationProps {
  onOpenProfile: () => void;
  profileOpen?: boolean;
}

export default function MobileBottomNavigation({
  onOpenProfile,
  profileOpen = false,
}: MobileBottomNavigationProps) {
  const pathname = usePathname();
  const isHome = !profileOpen && (pathname === '/player' || pathname.startsWith('/player/turfs'));
  const isBookings = !profileOpen && pathname === '/player/bookings';

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#082D20] border-t border-white/10 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3 h-[62px]">
        <Link
          href="/player"
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors duration-150 ${
            isHome ? 'text-[#B6F45C] font-semibold' : 'text-white/75 hover:text-white font-medium'
          }`}
        >
          <Home className={`h-5 w-5 ${isHome ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
          <span className="text-[11px] leading-none">Home</span>
        </Link>

        <Link
          href="/player/bookings"
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors duration-150 ${
            isBookings ? 'text-[#B6F45C] font-semibold' : 'text-white/75 hover:text-white font-medium'
          }`}
        >
          <Calendar className={`h-5 w-5 ${isBookings ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
          <span className="text-[11px] leading-none">My Bookings</span>
        </Link>

        <button
          type="button"
          onClick={onOpenProfile}
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors duration-150 ${
            profileOpen ? 'text-[#B6F45C] font-semibold' : 'text-white/75 hover:text-white font-medium'
          }`}
        >
          <User className={`h-5 w-5 ${profileOpen ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
          <span className="text-[11px] leading-none">Profile</span>
        </button>
      </div>
    </nav>
  );
}
