import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { hashPassword, setSession } from '@/lib/auth';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone, password, role, fullName, primarySport } = body;

    // Strict validation
    if (!phone || !password || !role || !fullName) {
      return NextResponse.json(
        { success: false, error: 'Full name, phone, password and role are required.' },
        { status: 400 }
      );
    }

    // Clean Indian 10-digit phone format
    const cleanPhone = phone.toString().replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid 10-digit mobile number.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    if (!['PLAYER', 'OWNER', 'COACH'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role selected.' },
        { status: 400 }
      );
    }

    // Check existing phone
    const existing = await db.get('SELECT id FROM users WHERE phone = ?', cleanPhone);
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this phone number already exists. Please log in.' },
        { status: 409 }
      );
    }

    const userId = 'usr_' + crypto.randomBytes(8).toString('hex');
    const passwordHash = await hashPassword(password);
    const now = new Date().toISOString();

    await db.run(
      `INSERT INTO users (id, phone, password_hash, role, full_name, primary_sport, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      userId,
      cleanPhone,
      passwordHash,
      role,
      fullName.trim(),
      primarySport?.trim() || null,
      now
    );

    const sessionUser = {
      id: userId,
      phone: cleanPhone,
      role: role as 'PLAYER' | 'OWNER' | 'COACH',
      fullName: fullName.trim(),
      primarySport: primarySport?.trim() || null,
    };

    await setSession(sessionUser);

    return NextResponse.json({
      success: true,
      user: sessionUser,
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred during registration.' },
      { status: 500 }
    );
  }
}
