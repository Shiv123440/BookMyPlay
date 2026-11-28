import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sport = searchParams.get('sport');
    const city = searchParams.get('city') || 'Raipur';
    const ownerId = searchParams.get('ownerId');

    let query = `
      SELECT t.*, 
        (SELECT image_url FROM turf_images WHERE turf_id = t.id AND is_cover = 1 LIMIT 1) as cover_image,
        (SELECT image_url FROM turf_images WHERE turf_id = t.id LIMIT 1) as fallback_image,
        u.full_name as owner_name, u.phone as owner_phone
      FROM turfs t
      JOIN users u ON t.owner_id = u.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (ownerId) {
      query += ` AND t.owner_id = ?`;
      params.push(ownerId);
    } else {
      query += ` AND t.is_active = 1`;
      if (city && city !== 'all') {
        query += ` AND LOWER(t.city) = LOWER(?)`;
        params.push(city);
      }
    }

    query += ` ORDER BY t.created_at DESC`;

    const turfs = db.prepare(query).all(...params) as any[];

    // Parse JSON fields
    const parsed = turfs
      .map((t) => {
        let sportsList: string[] = [];
        let amenitiesList: string[] = [];
        try { sportsList = JSON.parse(t.sports); } catch { sportsList = [t.sports]; }
        try { amenitiesList = JSON.parse(t.amenities || '[]'); } catch { amenitiesList = []; }

        return {
          id: t.id,
          ownerId: t.owner_id,
          ownerName: t.owner_name,
          ownerPhone: t.owner_phone,
          name: t.name,
          description: t.description,
          address: t.address,
          city: t.city,
          sports: sportsList,
          hourlyRateInr: t.hourly_rate_inr,
          openingTime: t.opening_time,
          closingTime: t.closing_time,
          slotDurationMinutes: t.slot_duration_minutes,
          amenities: amenitiesList,
          turfSize: t.turf_size,
          isActive: Boolean(t.is_active),
          coverImage: t.cover_image || t.fallback_image || '/uploads/placeholder-turf.jpg',
          createdAt: t.created_at,
        };
      })
      .filter((t) => {
        if (!sport || sport === 'all') return true;
        return t.sports.some((s: string) => s.toLowerCase() === sport.toLowerCase());
      });

    return NextResponse.json({ success: true, turfs: parsed });
  } catch (error: any) {
    console.error('Fetch turfs error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch turfs' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'OWNER') {
      return NextResponse.json(
        { success: false, error: 'Only turf owners can list facilities.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      name,
      description,
      address,
      city,
      sports,
      hourlyRateInr,
      openingTime,
      closingTime,
      amenities,
      turfSize,
      images, // array of image URLs
    } = body;

    if (!name || !address || !city || !sports || !sports.length || !hourlyRateInr || !openingTime || !closingTime) {
      return NextResponse.json(
        { success: false, error: 'Please provide all required facility details.' },
        { status: 400 }
      );
    }

    const rate = parseInt(hourlyRateInr, 10);
    if (isNaN(rate) || rate <= 0) {
      return NextResponse.json(
        { success: false, error: 'Hourly rate must be a positive number.' },
        { status: 400 }
      );
    }

    if (!images || !images.length) {
      return NextResponse.json(
        { success: false, error: 'At least one turf photograph is required before publishing.' },
        { status: 400 }
      );
    }

    const turfId = 'trf_' + crypto.randomBytes(8).toString('hex');
    const now = new Date().toISOString();

    const insertTurfTx = db.transaction(() => {
      db.prepare(`
        INSERT INTO turfs (
          id, owner_id, name, description, address, city, sports, 
          hourly_rate_inr, opening_time, closing_time, slot_duration_minutes, 
          amenities, turf_size, is_active, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        turfId,
        user.id,
        name.trim(),
        description?.trim() || null,
        address.trim(),
        city.trim(),
        JSON.stringify(sports),
        rate,
        openingTime,
        closingTime,
        60,
        JSON.stringify(amenities || []),
        turfSize?.trim() || null,
        1,
        now,
        now
      );

      // Insert images
      const insertImg = db.prepare(`
        INSERT INTO turf_images (id, turf_id, image_url, is_cover, display_order, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      images.forEach((imgUrl: string, idx: number) => {
        insertImg.run(
          'img_' + crypto.randomBytes(8).toString('hex'),
          turfId,
          imgUrl,
          idx === 0 ? 1 : 0,
          idx,
          now
        );
      });
    });

    insertTurfTx();

    return NextResponse.json({
      success: true,
      turfId,
      message: 'Turf listing published successfully!',
    });
  } catch (error: any) {
    console.error('Create turf error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create turf listing.' },
      { status: 500 }
    );
  }
}
