'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { X, Phone, LogOut, Calendar, User, Trophy, Users } from 'lucide-react';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  user: {
    fullName: string;
    phone: string;
  };
}

export default function ProfileModal({ open, onClose, user }: ProfileModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      document.addEventListener('keydown', onKeyDown);
    }
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      window.location.assign('/login');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Player Profile"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 p-0 md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-sm bg-white rounded-t-2xl md:rounded-2xl border border-[#E2E8E3] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#14221A]">Account Profile</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="p-2 rounded-lg text-[#66736B] hover:text-[#14221A] hover:bg-[#F6F8F6] min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F6F8F6] border border-[#E2E8E3]">
          <div className="h-11 w-11 rounded-full bg-[#104D35] text-[#B6F45C] flex items-center justify-center shrink-0">
            <User className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#14221A] truncate">{user.fullName}</p>
            <p className="text-xs text-[#66736B] flex items-center gap-1 mt-0.5 tabular-nums">
              <Phone className="h-3 w-3" />
              +91 {user.phone}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Link
            href="/player/bookings"
            onClick={onClose}
            className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[#E2E8E3] hover:bg-[#F6F8F6] text-xs font-semibold text-[#14221A] min-h-[44px]"
          >
            <Calendar className="h-4 w-4 text-[#104D35]" />
            My Bookings
          </Link>

          <Link
            href="/player/championships"
            onClick={onClose}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-[#E2E8E3] hover:bg-[#F6F8F6] text-xs font-semibold text-[#14221A] min-h-[44px]"
          >
            <span className="flex items-center gap-2.5">
              <Trophy className="h-4 w-4 text-[#104D35]" />
              Championships
            </span>
            <span className="text-[10px] font-medium text-[#66736B]">Coming Soon</span>
          </Link>

          <Link
            href="/player/community"
            onClick={onClose}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-[#E2E8E3] hover:bg-[#F6F8F6] text-xs font-semibold text-[#14221A] min-h-[44px]"
          >
            <span className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-[#104D35]" />
              Community
            </span>
            <span className="text-[10px] font-medium text-[#66736B]">Coming Soon</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-700 min-h-[44px] transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}
