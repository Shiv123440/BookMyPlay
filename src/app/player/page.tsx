import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import db from '@/lib/db';
import Navbar from '@/components/Navbar';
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
  const turfs = db.prepare(`
    SELECT t.*, 
      (SELECT image_url FROM turf_images WHERE turf_id = t.id AND is_cover = 1 LIMIT 1) as cover_image,
      (SELECT image_url FROM turf_images WHERE turf_id = t.id LIMIT 1) as fallback_image
    FROM turfs t
    WHERE t.is_active = 1
    ORDER BY t.created_at DESC
  `).all() as any[];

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
      coverImage: t.cover_image || t.fallback_image || 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=600&q=80',
    };
  });

  return (
    <div className="min-h-screen pb-20">
      <Navbar user={user} />
      <PlayerFeedView turfs={parsedTurfs} initialSport={searchParams.sport || 'ALL'} />
    </div>
  );
}
