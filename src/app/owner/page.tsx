import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import db from '@/lib/db';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { PlusCircle, MapPin, Clock, AlertCircle } from 'lucide-react';
import OwnerQuickActions from './OwnerQuickActions';

export default async function OwnerDashboardPage() {
  const user = await getSessionUser();

  if (!user || user.role !== 'OWNER') {
    redirect('/login');
  }

  // Fetch Owner's Turfs
  const turfs = await db.all<any>(
    `SELECT t.*, 
      (SELECT image_url FROM turf_images WHERE turf_id = t.id AND is_cover = 1 LIMIT 1) as cover_image,
      (SELECT image_url FROM turf_images WHERE turf_id = t.id LIMIT 1) as fallback_image
     FROM turfs t
     WHERE t.owner_id = ?
     ORDER BY t.created_at DESC`,
    user.id
  );

  // Fetch Pending Requests Count
  const pendingCount =
    (
      await db.get<{ count: number }>(
        `SELECT COUNT(*)::int as count 
         FROM bookings b
         JOIN turfs t ON b.turf_id = t.id
         WHERE t.owner_id = ? AND b.status = 'PENDING'`,
        user.id
      )
    )?.count || 0;

  // Fetch Confirmed / Accepted Count
  const acceptedCount =
    (
      await db.get<{ count: number }>(
        `SELECT COUNT(*)::int as count 
         FROM bookings b
         JOIN turfs t ON b.turf_id = t.id
         WHERE t.owner_id = ? AND b.status = 'ACCEPTED'`,
        user.id
      )
    )?.count || 0;

  // Fetch Recent Pending Requests
  const recentRequests = await db.all<any>(
    `SELECT b.*, t.name as turf_name, u.full_name as player_name, u.phone as player_phone
     FROM bookings b
     JOIN turfs t ON b.turf_id = t.id
     JOIN users u ON b.player_id = u.id
     WHERE t.owner_id = ? AND b.status = 'PENDING'
     ORDER BY b.created_at DESC
     LIMIT 5`,
    user.id
  );

  return (
    <div className="min-h-screen pb-16">
      <Navbar user={user} />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Welcome, {user.fullName}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Turf Management & Booking Console
            </p>
          </div>
          <Link
            href="/owner/turfs/new"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all min-h-[44px]"
          >
            <PlusCircle className="h-4 w-4" />
            Add New Turf
          </Link>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
            <span className="block text-2xl font-bold text-slate-900 tabular-nums">
              {turfs.length}
            </span>
            <span className="text-[11px] font-medium text-slate-500">My Turfs</span>
          </div>

          <Link
            href="/owner/requests"
            className="bg-amber-50/70 hover:bg-amber-100/70 p-3.5 rounded-xl border border-amber-200 text-center transition-colors block"
          >
            <span className="block text-2xl font-bold text-amber-700 tabular-nums">
              {pendingCount}
            </span>
            <span className="text-[11px] font-semibold text-amber-800">Pending Requests</span>
          </Link>

          <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200 text-center">
            <span className="block text-2xl font-bold text-emerald-700 tabular-nums">
              {acceptedCount}
            </span>
            <span className="text-[11px] font-semibold text-emerald-800">Confirmed Slots</span>
          </div>
        </div>

        {/* Actionable Incoming Requests Section */}
        {recentRequests.length > 0 && (
          <section className="bg-white rounded-xl border border-amber-200 overflow-hidden shadow-sm">
            <div className="bg-amber-50 px-4 py-3 border-b border-amber-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <h2 className="text-sm font-bold text-amber-900">
                  Incoming Requests Needing Attention ({recentRequests.length})
                </h2>
              </div>
              <Link href="/owner/requests" className="text-xs font-semibold text-amber-800 hover:underline">
                View All →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {recentRequests.map((req) => (
                <div key={req.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{req.player_name}</span>
                      <span className="text-xs text-slate-500 tabular-nums font-mono">({req.player_phone})</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      <strong>{req.turf_name}</strong> • Date: <span className="tabular-nums font-semibold">{req.booking_date}</span> • Slot: <span className="tabular-nums font-semibold">{req.start_time} - {req.end_time}</span>
                    </p>
                    <p className="text-xs text-emerald-700 font-bold mt-1 tabular-nums">
                      Payable at Venue: ₹{req.total_amount_inr}
                    </p>
                  </div>
                  <OwnerQuickActions bookingId={req.id} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* My Listed Turfs Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">My Listed Facilities</h2>
            <span className="text-xs text-slate-500">{turfs.length} Active</span>
          </div>

          {turfs.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center space-y-3">
              <p className="text-sm text-slate-600">You haven&apos;t added any turfs or facilities yet.</p>
              <Link
                href="/owner/turfs/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors"
              >
                <PlusCircle className="h-4 w-4" />
                List Your First Turf
              </Link>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {turfs.map((turf) => {
                let sportsList: string[] = [];
                try { sportsList = JSON.parse(turf.sports); } catch { sportsList = [turf.sports]; }
                const img = turf.cover_image || turf.fallback_image || 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=600&q=80';

                return (
                  <div key={turf.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between">
                    <div>
                      {/* Image Thumbnail */}
                      <div className="relative h-36 w-full bg-slate-100 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img}
                          alt={turf.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-bold text-slate-800">
                          {turf.is_active ? 'ACTIVE' : 'INACTIVE'}
                        </div>
                      </div>

                      <div className="p-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-1">
                          <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{turf.name}</h3>
                          <span className="text-xs font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                            ₹{turf.hourly_rate_inr}/hr
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 flex items-center gap-1 line-clamp-1">
                          <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                          {turf.address}, {turf.city}
                        </p>

                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <span className="flex items-center gap-1 tabular-nums">
                            <Clock className="h-3 w-3 text-slate-400" />
                            {turf.opening_time} - {turf.closing_time}
                          </span>
                        </div>

                        {/* Sports Badges */}
                        <div className="flex flex-wrap gap-1 pt-1">
                          {sportsList.map((s, idx) => (
                            <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs">
                      <Link
                        href={`/player/turfs/${turf.id}`}
                        className="font-medium text-emerald-700 hover:underline"
                        target="_blank"
                      >
                        Preview as Player ↗
                      </Link>
                      <Link
                        href={`/owner/requests?turfId=${turf.id}`}
                        className="font-medium text-slate-600 hover:text-slate-900"
                      >
                        Manage Bookings
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
