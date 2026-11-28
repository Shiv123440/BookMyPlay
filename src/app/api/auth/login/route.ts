import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyPassword, setSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone, password } = body;

    if (!phone || !password) {
      return NextResponse.json(
        { success: false, error: 'Phone number and password are required.' },
        { status: 400 }
      );
    }

    const cleanPhone = phone.toString().replace(/\D/g, '').slice(-10);
    const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(cleanPhone) as any;

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid phone number or password.' },
        { status: 401 }
      );
    }

    const passwordValid = await verifyPassword(password, user.password_hash);
    if (!passwordValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid phone number or password.' },
        { status: 401 }
      );
    }

    const sessionUser = {
      id: user.id,
      phone: user.phone,
      role: user.role,
      fullName: user.full_name,
      primarySport: user.primary_sport,
    };

    await setSession(sessionUser);

    return NextResponse.json({
      success: true,
      user: sessionUser,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred during login.' },
      { status: 500 }
    );
  }
}
