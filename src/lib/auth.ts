import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import db from './db';

const COOKIE_NAME = 'bmp_session';
const SESSION_SECRET = process.env.SESSION_SECRET || 'bookmyplay-mvp-session-secret-key';

function signPayload(encoded: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
}

function verifySignature(encoded: string, signature: string): boolean {
  const expected = signPayload(encoded);
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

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
  
  // Base64url encode & HMAC-sign session payload
  const encoded = Buffer.from(sessionData).toString('base64url');
  const signature = signPayload(encoded);
  const token = `${encoded}.${signature}`;

  cookieStore.set(COOKIE_NAME, token, {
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

    const parts = sessionCookie.value.split('.');
    if (parts.length !== 2) return null;

    const [encoded, signature] = parts;
    if (!verifySignature(encoded, signature)) return null;

    const decoded = Buffer.from(encoded, 'base64url').toString('utf-8');
    const data = JSON.parse(decoded);

    // Verify user exists in shared PostgreSQL database
    const user = await db.get<any>(
      'SELECT id, phone, role, full_name, primary_sport FROM users WHERE id = ?',
      data.id
    );
    if (user) {
      return {
        id: user.id,
        phone: user.phone,
        role: user.role,
        fullName: user.full_name,
        primarySport: user.primary_sport,
      };
    }

    return null;
  } catch {
    return null;
  }
}

export async function clearSession() {
  const cookieStore = cookies();
  cookieStore.delete(COOKIE_NAME);
}
