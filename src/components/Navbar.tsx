'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { LogOut, Calendar, PlusCircle } from 'lucide-react';

interface NavbarProps {
  user?: {
    id: string;
    phone: string;
    role: 'PLAYER' | 'OWNER' | 'COACH' | 'ADMIN';
    fullName: string;
  } | null;
}

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch {
      router.push('/login');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Brand */}
        <Link 
          href={user ? (user.role === 'OWNER' ? '/owner' : user.role === 'COACH' ? '/coach' : '/player') : '/'}
          className="flex items-center gap-2"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-lg tracking-tight">
            B
          </div>
          <div>
            <span className="text-base font-bold text-slate-900 tracking-tight">BookMyPlay</span>
            <span className="block text-[10px] text-slate-500 font-medium leading-none">Play. Connect. Learn.</span>
          </div>
        </Link>

        {/* Right side items */}
        {user ? (
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
              {user.fullName.split(' ')[0]} ({user.role})
            </span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors min-h-[44px] min-w-[44px] justify-center"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors min-h-[44px]"
          >
            Login / Register
          </Link>
        )}
      </div>

      {/* Role specific secondary sub-navigation for Owner */}
      {user?.role === 'OWNER' && (
        <nav className="mt-2.5 flex items-center gap-1 border-t border-slate-100 pt-2 overflow-x-auto no-scrollbar">
          <Link
            href="/owner"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap min-h-[40px] flex items-center ${
              pathname === '/owner' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Dashboard
          </Link>
          <Link
            href="/owner/requests"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap min-h-[40px] flex items-center gap-1 ${
              pathname === '/owner/requests' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Booking Requests
          </Link>
          <Link
            href="/owner/turfs/new"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap min-h-[40px] flex items-center gap-1 ${
              pathname === '/owner/turfs/new' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Add Turf
          </Link>
        </nav>
      )}

      {/* Role specific secondary sub-navigation for Player */}
      {user?.role === 'PLAYER' && (
        <nav className="mt-2.5 flex items-center gap-1 border-t border-slate-100 pt-2 overflow-x-auto no-scrollbar">
          <Link
            href="/player"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap min-h-[40px] flex items-center ${
              pathname === '/player' || pathname.startsWith('/player/turfs')
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Book Court
          </Link>
          <Link
            href="/player/bookings"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap min-h-[40px] flex items-center gap-1 ${
              pathname === '/player/bookings' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            My Bookings
          </Link>
        </nav>
      )}
    </header>
  );
}
