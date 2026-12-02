import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import db from '@/lib/db';
import PlayerFeedView from './PlayerFeedView';

export default async function PlayerDashboardPage({
  searchParams,
}: {
  searchParams: { sport?: string };
}) {
  const user = await getSessionUser();

  if (!user || user.role !== 'PLAYER') {
    redirect('/login');
  }

  // Fetch active turfs with images
  const turfs = await db.all<any>(
    `SELECT t.*, 
      (SELECT image_url FROM turf_images WHERE turf_id = t.id AND is_cover = 1 LIMIT 1) as cover_image,
      (SELECT image_url FROM turf_images WHERE turf_id = t.id LIMIT 1) as fallback_image
     FROM turfs t
     WHERE t.is_active = 1
     ORDER BY t.created_at DESC`
  );

  const parsedTurfs = turfs.map((t) => {
    let sportsList: string[] = [];
    try { sportsList = JSON.parse(t.sports); } catch { sportsList = [t.sports]; }
    return {
      id: t.id,
      name: t.name,
      address: t.address,
      city: t.city,
      sports: sportsList,
      hourlyRateInr: t.hourly_rate_inr,
      openingTime: t.opening_time,
      closingTime: t.closing_time,
      coverImage: t.cover_image || t.fallback_image || '/images/player-hero-football.webp',
    };
  });

  return (
    <PlayerFeedView
      user={user}
      turfs={parsedTurfs}
      initialSport={searchParams.sport || 'ALL'}
    />
  );
}
