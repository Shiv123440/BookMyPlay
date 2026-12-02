'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { User, LogOut, ChevronDown, Phone } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

interface PlayerHeaderProps {
  user: {
    id: string;
    phone: string;
    role: string;
    fullName: string;
    primarySport?: string | null;
  };
  onProfileClick?: () => void;
}

export default function PlayerHeader({ user, onProfileClick }: PlayerHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      window.location.assign('/login');
    }
  };

  const firstName = user.fullName.split(' ')[0];
  const isHome = pathname === '/player' || pathname.startsWith('/player/turfs');
  const isBookings = pathname === '/player/bookings';
  const isChampionships = pathname === '/player/championships';
  const isCommunity = pathname === '/player/community';

  const navItems = [
    { href: '/player', label: 'Home', active: isHome },
    { href: '/player/bookings', label: 'My Bookings', active: isBookings },
    { href: '/player/championships', label: 'Championships', active: isChampionships },
    { href: '/player/community', label: 'Community', active: isCommunity },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#082D20] text-white pt-[env(safe-area-inset-top)]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-6 lg:px-10 xl:px-12 h-16 md:h-[68px] flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between gap-2 lg:gap-4">
        {/* Left: Official Horizontal BookMyPlay Logo */}
        <Link
          href="/player"
          className="flex items-center justify-self-start shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F45C] rounded-lg"
          aria-label="BookMyPlay Home"
        >
          <BrandLogo
            variant="horizontal"
            size="sm"
            priority
            className="h-[32px] lg:h-[40px] w-auto max-w-[152px] lg:max-w-[215px]"
          />
        </Link>

        {/* Center: Desktop Navigation (independently centered, identical dimensions across active/inactive) */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center justify-self-center gap-1 lg:gap-2 min-w-0">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-2.5 lg:px-4 py-2 rounded-lg text-xs lg:text-sm font-semibold h-[40px] flex items-center justify-center whitespace-nowrap box-border transition-[background-color,color] duration-150 ${
                item.active
                  ? 'bg-[#B6F45C] text-[#102B20]'
                  : 'text-white/85 hover:text-white hover:bg-white/10'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right: User Profile Entry & Dropdown */}
        <div className="relative justify-self-end" ref={menuRef}>
          <button
            type="button"
            onClick={() => {
              if (onProfileClick && window.innerWidth < 768) {
                onProfileClick();
              } else {
                setMenuOpen((prev) => !prev);
              }
            }}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-medium text-white transition-colors duration-150 min-h-[40px]"
          >
            <span className="h-6 w-6 rounded-full bg-[#104D35] border border-[#B6F45C]/40 flex items-center justify-center text-[#B6F45C]">
              <User className="h-3.5 w-3.5" />
            </span>
            <span className="max-w-[100px] truncate">{firstName}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-white/75 transition-transform duration-150 ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 rounded-xl bg-white text-[#14221A] border border-[#E2E8E3] shadow-lg py-2 z-50"
            >
              <div className="px-4 py-2.5 border-b border-[#E2E8E3]">
                <p className="text-sm font-bold text-[#14221A] truncate">{user.fullName}</p>
                <p className="text-xs text-[#66736B] flex items-center gap-1.5 mt-0.5 tabular-nums">
                  <Phone className="h-3 w-3" />
                  +91 {user.phone}
                </p>
              </div>
              <div className="pt-1">
                <Link
                  href="/player/bookings"
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                  className="block px-4 py-2.5 text-xs font-medium text-[#14221A] hover:bg-[#F6F8F6] transition-colors"
                >
                  My Bookings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  role="menuitem"
                  title="Logout"
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 flex items-center gap-2 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
