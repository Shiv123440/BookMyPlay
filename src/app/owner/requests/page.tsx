import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import db from '@/lib/db';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { Phone, ArrowLeft } from 'lucide-react';
import OwnerQuickActions from '../OwnerQuickActions';

export default async function OwnerRequestsPage({
  searchParams,
}: {
  searchParams: { status?: string; turfId?: string };
}) {
  const user = await getSessionUser();

  if (!user || user.role !== 'OWNER') {
    redirect('/login');
  }

  const selectedStatus = searchParams.status || 'ALL';

  let query = `
    SELECT b.*, t.name as turf_name, u.full_name as player_name, u.phone as player_phone
    FROM bookings b
    JOIN turfs t ON b.turf_id = t.id
    JOIN users u ON b.player_id = u.id
    WHERE t.owner_id = ?
  `;
  const params: any[] = [user.id];

  if (selectedStatus !== 'ALL') {
    query += ` AND b.status = ?`;
    params.push(selectedStatus);
  }

  if (searchParams.turfId) {
    query += ` AND b.turf_id = ?`;
    params.push(searchParams.turfId);
  }

  query += ` ORDER BY b.created_at DESC`;

  const requests = await db.all<any>(query, ...params);

  return (
    <div className="min-h-screen pb-20">
      <Navbar user={user} />

      <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-4">
        {/* Title */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Booking Requests</h1>
            <p className="text-xs text-slate-500">
              Manage incoming court reservations and slot confirmations
            </p>
          </div>
          <Link
            href="/owner"
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {['ALL', 'PENDING', 'ACCEPTED', 'REJECTED'].map((st) => (
            <Link
              key={st}
              href={`/owner/requests${st === 'ALL' ? '' : `?status=${st}`}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap min-h-[36px] flex items-center transition-colors ${
                selectedStatus === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {st === 'ALL' ? 'All Requests' : st}
            </Link>
          ))}
        </div>

        {/* Requests List */}
        {requests.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700">No booking requests found.</p>
            <p className="text-xs text-slate-500">
              When players request a time slot for your facility, they will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className={`bg-white rounded-xl border p-4 shadow-sm space-y-3 ${
                  req.status === 'PENDING'
                    ? 'border-amber-300 ring-1 ring-amber-100'
                    : req.status === 'ACCEPTED'
                    ? 'border-emerald-200'
                    : 'border-slate-200 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{req.player_name}</span>
                      <a
                        href={`tel:${req.player_phone}`}
                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-emerald-700 font-mono tabular-nums"
                      >
                        <Phone className="h-3 w-3" />
                        {req.player_phone}
                      </a>
                    </div>
                    <p className="text-xs font-semibold text-slate-800 mt-0.5">{req.turf_name}</p>
                  </div>

                  {/* Status Badge */}
                  <div>
                    {req.status === 'PENDING' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        PENDING
                      </span>
                    )}
                    {req.status === 'ACCEPTED' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        ACCEPTED
                      </span>
                    )}
                    {req.status === 'REJECTED' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                        REJECTED
                      </span>
                    )}
                    {req.status === 'CANCELLED' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        CANCELLED
                      </span>
                    )}
                  </div>
                </div>

                {/* Slot & Amount Details */}
                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <div>
                    <span className="text-slate-500 block text-[10px]">Date & Time Slot</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {req.booking_date} ({req.start_time} - {req.end_time})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Amount Payable</span>
                    <span className="font-bold text-emerald-700 tabular-nums">
                      ₹{req.total_amount_inr} (@ ₹{req.hourly_rate_inr}/hr)
                    </span>
                  </div>
                </div>

                {req.rejection_reason && (
                  <p className="text-xs text-rose-700 italic">
                    Reason: {req.rejection_reason}
                  </p>
                )}

                {/* Actions if Pending */}
                {req.status === 'PENDING' && (
                  <div className="pt-1 flex items-center justify-end">
                    <OwnerQuickActions bookingId={req.id} />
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
