import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const turf = db.prepare(`
      SELECT t.*, u.full_name as owner_name, u.phone as owner_phone
      FROM turfs t
      JOIN users u ON t.owner_id = u.id
      WHERE t.id = ?
    `).get(params.id) as any;

    if (!turf) {
      return NextResponse.json({ success: false, error: 'Turf not found.' }, { status: 404 });
    }

    const images = db.prepare(`
      SELECT * FROM turf_images WHERE turf_id = ? ORDER BY is_cover DESC, display_order ASC
    `).all(params.id) as any[];

    let sportsList: string[] = [];
    let amenitiesList: string[] = [];
    try { sportsList = JSON.parse(turf.sports); } catch { sportsList = [turf.sports]; }
    try { amenitiesList = JSON.parse(turf.amenities || '[]'); } catch { amenitiesList = []; }

    return NextResponse.json({
      success: true,
      turf: {
        id: turf.id,
        ownerId: turf.owner_id,
        ownerName: turf.owner_name,
        ownerPhone: turf.owner_phone,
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
        isActive: Boolean(turf.is_active),
        images: images.map((img) => ({
          id: img.id,
          url: img.image_url,
          isCover: Boolean(img.is_cover),
        })),
        createdAt: turf.created_at,
      },
    });
  } catch (error: any) {
    console.error('Fetch turf detail error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch turf details.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'OWNER') {
      return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 403 });
    }

    const existing = db.prepare('SELECT owner_id FROM turfs WHERE id = ?').get(params.id) as any;
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Turf not found.' }, { status: 404 });
    }

    if (existing.owner_id !== user.id) {
      return NextResponse.json({ success: false, error: 'You do not have permission to modify this facility.' }, { status: 403 });
    }

    const body = await req.json();
    const { hourlyRateInr, openingTime, closingTime, isActive } = body;

    const updates: string[] = [];
    const values: any[] = [];

    if (hourlyRateInr !== undefined) {
      const rate = parseInt(hourlyRateInr, 10);
      if (rate > 0) {
        updates.push('hourly_rate_inr = ?');
        values.push(rate);
      }
    }

    if (openingTime) {
      updates.push('opening_time = ?');
      values.push(openingTime);
    }

    if (closingTime) {
      updates.push('closing_time = ?');
      values.push(closingTime);
    }

    if (isActive !== undefined) {
      updates.push('is_active = ?');
      values.push(isActive ? 1 : 0);
    }

    if (!updates.length) {
      return NextResponse.json({ success: false, error: 'No fields to update.' }, { status: 400 });
    }

    updates.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(params.id);

    db.prepare(`UPDATE turfs SET ${updates.join(', ')} WHERE id = ?`).run(...values);

    return NextResponse.json({ success: true, message: 'Turf updated successfully.' });
  } catch (error: any) {
    console.error('Update turf error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update turf.' }, { status: 500 });
  }
}
