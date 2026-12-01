import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import db from '@/lib/db';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { Calendar, MapPin, CheckCircle2, ArrowLeft } from 'lucide-react';
import PlayerBookingCancelAction from './PlayerBookingCancelAction';

export default async function PlayerBookingsPage({
  searchParams,
}: {
  searchParams: { success?: string };
}) {
  const user = await getSessionUser();

  if (!user || user.role !== 'PLAYER') {
    redirect('/login');
  }

  const bookings = await db.all<any>(
    `SELECT b.*, t.name as turf_name, t.address as turf_address, t.city as turf_city,
      (SELECT image_url FROM turf_images WHERE turf_id = t.id AND is_cover = 1 LIMIT 1) as cover_image
     FROM bookings b
     JOIN turfs t ON b.turf_id = t.id
     WHERE b.player_id = ?
     ORDER BY b.created_at DESC`,
    user.id
  );

  return (
    <div className="min-h-screen pb-20">
      <Navbar user={user} />

      <main className="p-4 sm:p-6 space-y-4 max-w-2xl mx-auto">
        {/* Title */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">My Court Bookings</h1>
            <p className="text-xs text-slate-500">Track the status of your reservation requests</p>
          </div>
          <Link
            href="/player"
            className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Discover More
          </Link>
        </div>

        {searchParams.success && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-2.5 shadow-sm">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
            <div>
              <strong className="font-semibold block text-emerald-950">
                Booking Request Sent to Facility Owner!
              </strong>
              <span>
                Your request is currently <strong>Pending</strong>. The turf owner will review and accept your slot. You can check back here anytime for status updates.
              </span>
            </div>
          </div>
        )}

        {/* Bookings List */}
        {bookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-sm">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 mb-1">
              <Calendar className="h-6 w-6" />
            </div>
            <h2 className="text-sm font-bold text-slate-900">No Booking Requests Yet</h2>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              You haven&apos;t reserved any courts. Explore active turfs in Raipur and request your first game slot!
            </p>
            <Link
              href="/player"
              className="inline-block px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors"
            >
              Discover Courts
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">{b.turf_name}</h2>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                      {b.turf_address}, {b.turf_city}
                    </p>
                  </div>

                  {/* Status Badge */}
                  <div>
                    {b.status === 'PENDING' && (
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 inline-block">
                        ⏳ Pending Approval
                      </span>
                    )}
                    {b.status === 'ACCEPTED' && (
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 inline-block">
                        ✓ Confirmed Slot
                      </span>
                    )}
                    {b.status === 'REJECTED' && (
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-200 inline-block">
                        ✕ Declined
                      </span>
                    )}
                    {b.status === 'CANCELLED' && (
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-100 text-slate-600 inline-block">
                        Cancelled
                      </span>
                    )}
                  </div>
                </div>

                {/* Booking Detail Box */}
                <div className="bg-slate-50 rounded-lg p-3 grid grid-cols-2 gap-2 text-xs border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Date & Time</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {b.booking_date} ({b.start_time} - {b.end_time})
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Payable at Venue</span>
                    <span className="font-bold text-emerald-700 tabular-nums">
                      ₹{b.total_amount_inr} (@ ₹{b.hourly_rate_inr}/hr)
                    </span>
                  </div>
                </div>

                {b.rejection_reason && (
                  <p className="text-xs text-rose-700 italic">
                    Reason: {b.rejection_reason}
                  </p>
                )}

                {/* If Pending, player can cancel */}
                {b.status === 'PENDING' && (
                  <div className="pt-1 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500">Awaiting owner response</span>
                    <PlayerBookingCancelAction bookingId={b.id} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
