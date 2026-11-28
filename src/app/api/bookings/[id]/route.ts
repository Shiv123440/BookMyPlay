import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 });
    }

    const body = await req.json();
    const { action, rejectionReason } = body;

    const booking = db.prepare(`
      SELECT b.*, t.owner_id, t.name as turf_name 
      FROM bookings b
      JOIN turfs t ON b.turf_id = t.id
      WHERE b.id = ?
    `).get(params.id) as any;

    if (!booking) {
      return NextResponse.json({ success: false, error: 'Booking not found.' }, { status: 404 });
    }

    // Role verification
    if (user.role === 'OWNER') {
      if (booking.owner_id !== user.id) {
        return NextResponse.json({ success: false, error: 'Forbidden: You do not own this facility.' }, { status: 403 });
      }

      const now = new Date().toISOString();

      if (action === 'ACCEPT') {
        // Atomic transaction to accept and resolve conflicts
        const acceptTx = db.transaction(() => {
          // Double-check if another booking was already accepted for this slot
          const existingAccepted = db.prepare(`
            SELECT id FROM bookings 
            WHERE turf_id = ? AND booking_date = ? AND start_time = ? AND status = 'ACCEPTED' AND id != ?
          `).get(booking.turf_id, booking.booking_date, booking.start_time, booking.id);

          if (existingAccepted) {
            throw new Error('SLOT_ALREADY_CONFIRMED');
          }

          // 1. Accept target booking
          db.prepare(`
            UPDATE bookings 
            SET status = 'ACCEPTED', updated_at = ? 
            WHERE id = ?
          `).run(now, booking.id);

          // 2. Reject all other competing pending bookings for this exact slot
          db.prepare(`
            UPDATE bookings 
            SET status = 'REJECTED', 
                rejection_reason = 'Slot booked by another player', 
                updated_at = ? 
            WHERE turf_id = ? 
              AND booking_date = ? 
              AND start_time = ? 
              AND id != ? 
              AND status = 'PENDING'
          `).run(now, booking.turf_id, booking.booking_date, booking.start_time, booking.id);
        });

        try {
          acceptTx();
        } catch (txErr: any) {
          if (txErr.message === 'SLOT_ALREADY_CONFIRMED' || txErr.code?.includes('UNIQUE')) {
            return NextResponse.json(
              { success: false, error: 'Another reservation for this slot was already accepted.' },
              { status: 409 }
            );
          }
          throw txErr;
        }

        return NextResponse.json({
          success: true,
          message: 'Booking accepted! Slot is now confirmed and locked.',
        });
      } else if (action === 'REJECT') {
        db.prepare(`
          UPDATE bookings 
          SET status = 'REJECTED', 
              rejection_reason = ?, 
              updated_at = ? 
          WHERE id = ?
        `).run(rejectionReason?.trim() || 'Declined by facility owner', now, booking.id);

        return NextResponse.json({
          success: true,
          message: 'Booking request rejected.',
        });
      } else {
        return NextResponse.json({ success: false, error: 'Invalid action. Must be ACCEPT or REJECT.' }, { status: 400 });
      }
    } else if (user.role === 'PLAYER') {
      // Player canceling their own pending request
      if (booking.player_id !== user.id) {
        return NextResponse.json({ success: false, error: 'Forbidden: You do not own this booking.' }, { status: 403 });
      }

      if (action === 'CANCEL') {
        if (booking.status !== 'PENDING') {
          return NextResponse.json({ success: false, error: 'Only pending requests can be cancelled.' }, { status: 400 });
        }

        db.prepare(`
          UPDATE bookings 
          SET status = 'CANCELLED', updated_at = ? 
          WHERE id = ?
        `).run(new Date().toISOString(), booking.id);

        return NextResponse.json({ success: true, message: 'Booking request cancelled.' });
      }

      return NextResponse.json({ success: false, error: 'Invalid action for player.' }, { status: 400 });
    }

    return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 403 });
  } catch (error: any) {
    console.error('Update booking status error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update booking status.' }, { status: 500 });
  }
}
