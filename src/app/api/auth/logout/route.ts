import { NextResponse } from 'next/server';
import { clearSession, getSessionUser } from '@/lib/auth';

export async function POST() {
  await clearSession();
  return NextResponse.json({ success: true, message: 'Logged out successfully.' });
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ success: false, user: null }, { status: 401 });
  }
  return NextResponse.json({ success: true, user });
}
