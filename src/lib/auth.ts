import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import db from './db';

const COOKIE_NAME = 'bmp_session';

export interface SessionUser {
  id: string;
  phone: string;
  role: 'PLAYER' | 'OWNER' | 'COACH' | 'ADMIN';
  fullName: string;
  primarySport?: string | null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function setSession(user: SessionUser) {
  const cookieStore = cookies();
  const sessionData = JSON.stringify({
    id: user.id,
    phone: user.phone,
    role: user.role,
    fullName: user.fullName,
    primarySport: user.primarySport,
    createdAt: Date.now(),
  });
  
  // Base64 encode session payload for simple robust serialization
  const encoded = Buffer.from(sessionData).toString('base64');

  cookieStore.set(COOKIE_NAME, encoded, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get(COOKIE_NAME);
    if (!sessionCookie?.value) return null;

    const decoded = Buffer.from(sessionCookie.value, 'base64').toString('utf-8');
    const data = JSON.parse(decoded);

    // Verify user still exists in database
    const user = db.prepare('SELECT id, phone, role, full_name, primary_sport FROM users WHERE id = ?').get(data.id) as any;
    if (!user) return null;

    return {
      id: user.id,
      phone: user.phone,
      role: user.role,
      fullName: user.full_name,
      primarySport: user.primary_sport,
    };
  } catch {
    return null;
  }
}

export async function clearSession() {
  const cookieStore = cookies();
  cookieStore.delete(COOKIE_NAME);
}
