import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import db from '@/lib/db';
import PlayerPageChrome from '@/components/player/PlayerPageChrome';
import PlayerBookingsClient, { PlayerBookingItem } from './PlayerBookingsClient';

function parseSports(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.map(String);
      } catch {
        // fall through to comma split
      }
    }
    return trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export default async function PlayerBookingsPage({
  searchParams,
}: {
  searchParams: { success?: string };
}) {
  const user = await getSessionUser();

  if (!user || user.role !== 'PLAYER') {
    redirect('/login');
  }

  const rows = await db.all<any>(
    `SELECT b.*, t.name as turf_name, t.address as turf_address, t.city as turf_city, t.sports as turf_sports,
      (SELECT image_url FROM turf_images WHERE turf_id = t.id AND is_cover = 1 LIMIT 1) as cover_image,
      (SELECT image_url FROM turf_images WHERE turf_id = t.id LIMIT 1) as fallback_image
     FROM bookings b
     JOIN turfs t ON b.turf_id = t.id
     WHERE b.player_id = ?
     ORDER BY b.booking_date DESC, b.start_time DESC, b.created_at DESC`,
    user.id
  );

  const now = new Date();
  const istNowDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const istNowTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);

  const bookings: PlayerBookingItem[] = rows.map((b) => ({
    id: String(b.id),
    turfId: String(b.turf_id),
    turfName: String(b.turf_name),
    turfAddress: String(b.turf_address),
    turfCity: String(b.turf_city),
    coverImage: b.cover_image
      ? String(b.cover_image)
      : b.fallback_image
      ? String(b.fallback_image)
      : '/images/player-hero-football.webp',
    sports: parseSports(b.turf_sports),
    bookingDate: String(b.booking_date),
    startTime: String(b.start_time),
    endTime: String(b.end_time),
    hourlyRateInr: Number(b.hourly_rate_inr),
    totalAmountInr: Number(b.total_amount_inr),
    status: String(b.status),
    rejectionReason: b.rejection_reason ? String(b.rejection_reason) : null,
  }));

  return (
    <PlayerPageChrome user={user}>
      <PlayerBookingsClient
        bookings={bookings}
        showSuccessBanner={Boolean(searchParams.success)}
        istNowDate={istNowDate}
        istNowTime={istNowTime}
      />
    </PlayerPageChrome>
  );
}
