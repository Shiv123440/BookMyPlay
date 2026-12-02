import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Users } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import PlayerPageChrome from '@/components/player/PlayerPageChrome';

export default async function PlayerCommunityPage() {
  const user = await getSessionUser();

  if (!user || user.role !== 'PLAYER') {
    redirect('/login');
  }

  return (
    <PlayerPageChrome user={user}>
      <main className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-8 sm:py-12">
        <div className="mx-auto max-w-2xl bg-white rounded-2xl border border-[#E2E8E3] p-6 sm:p-10 text-center space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#F1EEFA] text-[#5B4397] mx-auto">
            <Users className="h-6 w-6" />
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#104D35]">
              Coming Soon
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#14221A] tracking-tight">
              Player Community
            </h1>
            <p className="text-xs sm:text-sm text-[#66736B] max-w-md mx-auto leading-relaxed">
              Connect with local players, follow regular turf groups, and coordinate weekly pickup games in Raipur.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/player"
              className="inline-flex items-center justify-center rounded-xl bg-[#B6F45C] hover:bg-[#c5f876] text-[#102B20] font-bold text-xs sm:text-sm px-6 py-3 min-h-[44px] transition-colors"
            >
              Browse Available Courts
            </Link>
          </div>
        </div>
      </main>
    </PlayerPageChrome>
  );
}
