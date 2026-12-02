import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import db from '@/lib/db';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import TurfBookingClient from './TurfBookingClient';
import PlayerPageChrome from '@/components/player/PlayerPageChrome';

export default async function TurfDetailsPage({ params }: { params: { id: string } }) {
  const user = await getSessionUser();

  if (!user || user.role !== 'PLAYER') {
    redirect('/login');
  }

  // Fetch Turf with images
  const turf = await db.get<any>(
    `SELECT t.*, u.full_name as owner_name, u.phone as owner_phone
     FROM turfs t
     JOIN users u ON t.owner_id = u.id
     WHERE t.id = ? AND t.is_active = 1`,
    params.id
  );

  if (!turf) {
    redirect('/player');
  }

  const images = await db.all<any>(
    `SELECT image_url, is_cover FROM turf_images WHERE turf_id = ? ORDER BY is_cover DESC, display_order ASC`,
    params.id
  );

  let sportsList: string[] = [];
  let amenitiesList: string[] = [];
  try { sportsList = JSON.parse(turf.sports); } catch { sportsList = [turf.sports]; }
  try { amenitiesList = JSON.parse(turf.amenities || '[]'); } catch { amenitiesList = []; }

  const formattedTurf = {
    id: turf.id,
    name: turf.name,
    description: turf.description,
    address: turf.address,
    city: turf.city,
    sports: sportsList,
    hourlyRateInr: turf.hourly_rate_inr,
    openingTime: turf.opening_time,
    closingTime: turf.closing_time,
    slotDurationMinutes: turf.slot_duration_minutes,
    amenities: amenitiesList,
    turfSize: turf.turf_size,
    images: images.length ? images.map((i) => i.image_url) : ['https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=800&q=80'],
    ownerName: turf.owner_name,
  };

  return (
    <PlayerPageChrome user={user} showBottomNav={false}>
      <div className="w-full bg-white border-b border-[#E2E8E3]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-2.5 flex items-center justify-between">
          <Link href="/player" className="flex items-center gap-1.5 text-xs font-semibold text-[#14221A] hover:text-[#104D35] min-h-[40px]">
            <ArrowLeft className="h-4 w-4" />
            Back to Turfs
          </Link>
          <span className="text-xs font-bold text-[#14221A] line-clamp-1 max-w-[200px] sm:max-w-md">
            {formattedTurf.name}
          </span>
        </div>
      </div>

      <TurfBookingClient turf={formattedTurf} />
    </PlayerPageChrome>
  );
}
