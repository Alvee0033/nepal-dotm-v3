import 'server-only';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { db } from './db';

export const SESSION_COOKIE = 'nepal3_demo_session';
const SESSION_MS = 8 * 60 * 60 * 1000;

function tokenHash(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function passwordHash(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function checkPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash || !/^[a-f0-9]{128}$/.test(hash)) return false;
  const candidate = scryptSync(password, salt, 64);
  return timingSafeEqual(candidate, Buffer.from(hash, 'hex'));
}

export function createSession(username: string): string {
  const token = randomBytes(32).toString('hex');
  db().prepare('INSERT INTO sessions (token_hash, username, expires_at) VALUES (?, ?, ?)').run(tokenHash(token), username, Date.now() + SESSION_MS);
  return token;
}

export function deleteSession(token: string): void {
  db().prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash(token));
}

export async function getAdmin(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const row = db().prepare('SELECT username FROM sessions WHERE token_hash = ? AND expires_at > ?').get(tokenHash(token), Date.now()) as { username: string } | undefined;
  return row?.username || null;
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const reqHost = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
    return originHost === reqHost;
  }
  catch { return false; }
}

export function sessionCookie(token: string, request: Request) {
  const proto = request.headers.get('x-forwarded-proto') || new URL(request.url).protocol.replace(':', '');
  return { name: SESSION_COOKIE, value: token, httpOnly: true, sameSite: 'lax' as const, secure: proto === 'https', path: '/', maxAge: SESSION_MS / 1000 };
}
