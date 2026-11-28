import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    if (user.role === 'PLAYER') {
      let query = `
        SELECT b.*, t.name as turf_name, t.address as turf_address, t.city as turf_city,
          (SELECT image_url FROM turf_images WHERE turf_id = t.id AND is_cover = 1 LIMIT 1) as cover_image
        FROM bookings b
        JOIN turfs t ON b.turf_id = t.id
        WHERE b.player_id = ?
      `;
      const params: any[] = [user.id];

      if (status) {
        query += ` AND b.status = ?`;
        params.push(status);
      }
      query += ` ORDER BY b.created_at DESC`;

      const bookings = db.prepare(query).all(...params) as any[];
      return NextResponse.json({
        success: true,
        bookings: bookings.map((b) => ({
          id: b.id,
          turfId: b.turf_id,
          turfName: b.turf_name,
          turfAddress: b.turf_address,
          turfCity: b.turf_city,
          coverImage: b.cover_image || '/uploads/placeholder-turf.jpg',
          bookingDate: b.booking_date,
          startTime: b.start_time,
          endTime: b.end_time,
          durationHours: b.duration_hours,
          hourlyRateInr: b.hourly_rate_inr,
          totalAmountInr: b.total_amount_inr,
          status: b.status,
          rejectionReason: b.rejection_reason,
          createdAt: b.created_at,
        })),
      });
    } else if (user.role === 'OWNER') {
      let query = `
        SELECT b.*, t.name as turf_name, u.full_name as player_name, u.phone as player_phone
        FROM bookings b
        JOIN turfs t ON b.turf_id = t.id
        JOIN users u ON b.player_id = u.id
        WHERE t.owner_id = ?
      `;
      const params: any[] = [user.id];

      if (status) {
        query += ` AND b.status = ?`;
        params.push(status);
      }
      query += ` ORDER BY b.created_at DESC`;

      const bookings = db.prepare(query).all(...params) as any[];
      return NextResponse.json({
        success: true,
        bookings: bookings.map((b) => ({
          id: b.id,
          turfId: b.turf_id,
          turfName: b.turf_name,
          playerName: b.player_name,
          playerPhone: b.player_phone,
          bookingDate: b.booking_date,
          startTime: b.start_time,
          endTime: b.end_time,
          durationHours: b.duration_hours,
          hourlyRateInr: b.hourly_rate_inr,
          totalAmountInr: b.total_amount_inr,
          status: b.status,
          rejectionReason: b.rejection_reason,
          createdAt: b.created_at,
        })),
      });
    } else {
      return NextResponse.json({ success: true, bookings: [] });
    }
  } catch (error: any) {
    console.error('Fetch bookings error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch bookings.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Please log in as a player to submit a booking request.' },
        { status: 401 }
      );
    }

    if (user.role !== 'PLAYER') {
      return NextResponse.json(
        { success: false, error: 'Only players can book court slots.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { turfId, bookingDate, startTime, endTime } = body;

    if (!turfId || !bookingDate || !startTime || !endTime) {
      return NextResponse.json(
        { success: false, error: 'Turf, date, start time and end time are required.' },
        { status: 400 }
      );
    }

    const turf = db.prepare('SELECT id, hourly_rate_inr, is_active FROM turfs WHERE id = ?').get(turfId) as any;
    if (!turf || !turf.is_active) {
      return NextResponse.json(
        { success: false, error: 'This facility is currently inactive or not found.' },
        { status: 404 }
      );
    }

    // Check if slot is already confirmed
    const conflictAccepted = db.prepare(`
      SELECT id FROM bookings 
      WHERE turf_id = ? AND booking_date = ? AND start_time = ? AND status = 'ACCEPTED'
    `).get(turfId, bookingDate, startTime);

    if (conflictAccepted) {
      return NextResponse.json(
        { success: false, error: 'This slot is already booked and confirmed by another player.' },
        { status: 409 }
      );
    }

    // Check if slot is blocked by owner
    const conflictBlocked = db.prepare(`
      SELECT id FROM turf_availability_blocks 
      WHERE turf_id = ? AND block_date = ? AND start_time = ?
    `).get(turfId, bookingDate, startTime);

    if (conflictBlocked) {
      return NextResponse.json(
        { success: false, error: 'This slot has been blocked by the turf owner.' },
        { status: 409 }
      );
    }

    const bookingId = 'bkg_' + crypto.randomBytes(8).toString('hex');
    const now = new Date().toISOString();
    const rate = turf.hourly_rate_inr;
    const totalAmount = rate * 1; // 1 hour standard

    db.prepare(`
      INSERT INTO bookings (
        id, turf_id, player_id, booking_date, start_time, end_time,
        duration_hours, hourly_rate_inr, total_amount_inr, status, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?)
    `).run(
      bookingId,
      turfId,
      user.id,
      bookingDate,
      startTime,
      endTime,
      1,
      rate,
      totalAmount,
      now,
      now
    );

    return NextResponse.json({
      success: true,
      bookingId,
      message: 'Booking request submitted! Awaiting turf owner acceptance.',
    });
  } catch (error: any) {
    console.error('Create booking error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit booking request.' },
      { status: 500 }
    );
  }
}
