import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import { Dumbbell, Trophy } from 'lucide-react';

export default async function CoachDashboardPage() {
  const user = await getSessionUser();

  if (!user || user.role !== 'COACH') {
    redirect('/login');
  }

  return (
    <div className="min-h-screen pb-20">
      <Navbar user={user} />

      <main className="p-4 sm:p-6 space-y-5 max-w-xl mx-auto">
        {/* Welcome */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-lg">
              <Dumbbell className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">{user.fullName}</h1>
              <p className="text-xs text-slate-500">
                Registered Coach {user.primarySport ? `• ${user.primarySport}` : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Placeholder Features */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-4 shadow-sm">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700 mb-1">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Coaching Services Portal</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
              Professional coaching services, student enrollment rosters, batch calendars, and training packages will launch in Phase 2.
            </p>
          </div>
          <div className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
            Coming Soon in Next Phase
          </div>
        </div>
      </main>
    </div>
  );
}
