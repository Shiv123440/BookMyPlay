import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');

    if (!date) {
      return NextResponse.json({ success: false, error: 'Target date (YYYY-MM-DD) is required.' }, { status: 400 });
    }

    const turf = await db.get<any>('SELECT opening_time, closing_time FROM turfs WHERE id = ?', params.id);
    if (!turf) {
      return NextResponse.json({ success: false, error: 'Turf not found.' }, { status: 404 });
    }

    // Parse operating hours (e.g. "06:00" to "23:00")
    const startHour = parseInt(turf.opening_time.split(':')[0], 10);
    const endHour = parseInt(turf.closing_time.split(':')[0], 10);

    // Fetch accepted bookings for this date
    const acceptedBookings = await db.all<any>(
      `SELECT start_time, end_time FROM bookings 
       WHERE turf_id = ? AND booking_date = ? AND status = 'ACCEPTED'`,
      params.id,
      date
    );

    const acceptedStarts = new Set(acceptedBookings.map((b) => b.start_time));

    // Fetch manual owner blocks
    const blocks = await db.all<any>(
      `SELECT start_time, end_time, reason FROM turf_availability_blocks
       WHERE turf_id = ? AND block_date = ?`,
      params.id,
      date
    );

    const blockedStarts = new Map(blocks.map((b) => [b.start_time, b.reason || 'Maintenance']));

    // Generate 1-hour slots
    const slots = [];
    for (let h = startHour; h < endHour; h++) {
      const startStr = `${h.toString().padStart(2, '0')}:00`;
      const endStr = `${(h + 1).toString().padStart(2, '0')}:00`;

      let status = 'AVAILABLE';
      let reason: string | undefined = undefined;

      if (acceptedStarts.has(startStr)) {
        status = 'ACCEPTED';
        reason = 'Booked';
      } else if (blockedStarts.has(startStr)) {
        status = 'BLOCKED';
        reason = blockedStarts.get(startStr);
      }

      slots.push({
        startTime: startStr,
        endTime: endStr,
        label: `${startStr} - ${endStr}`,
        status,
        reason,
      });
    }

    return NextResponse.json({
      success: true,
      date,
      slots,
    });
  } catch (error: any) {
    console.error('Fetch availability error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch slot availability.' }, { status: 500 });
  }
}
