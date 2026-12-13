import { NextRequest, NextResponse } from 'next/server';
import { checkPassword, createSession, deleteSession, getAdmin, isSameOrigin, SESSION_COOKIE, sessionCookie } from '../../../../lib/auth';
import { clearRateLimit, consumeRateLimit, db } from '../../../../lib/db';

export const runtime = 'nodejs';

export async function GET() {
  const username = await getAdmin();
  return NextResponse.json({ authenticated: !!username, username }, { status: username ? 200 : 401 });
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const body = await request.json().catch(() => null);
  const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!username || !password || username.length > 80 || password.length > 200) return NextResponse.json({ error: 'Enter a username and password.' }, { status: 400 });
  const subject = `${request.headers.get('x-real-ip') || 'local'}:${username}`;
  if (!consumeRateLimit('login', subject, 5, 15 * 60_000)) return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
  const row = db().prepare('SELECT password_hash FROM admins WHERE username = ?').get(username) as { password_hash: string } | undefined;
  if (!row || !checkPassword(password, row.password_hash)) return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
  clearRateLimit('login', subject);
  const token = createSession(username);
  const response = NextResponse.json({ authenticated: true, username });
  response.cookies.set(sessionCookie(token, request));
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token) deleteSession(token);
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set({ name: SESSION_COOKIE, value: '', path: '/', maxAge: 0 });
  return response;
}
