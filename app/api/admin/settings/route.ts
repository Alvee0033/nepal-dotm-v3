import { NextResponse } from 'next/server';
import { checkPassword, createSession, getAdmin, isSameOrigin, passwordHash, sessionCookie } from '../../../../lib/auth';
import { db } from '../../../../lib/db';

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const currentUsername = await getAdmin();
  if (!currentUsername) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let body: { currentPassword?: string; newUsername?: string; newPassword?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const currentPassword = String(body.currentPassword || '');
  const newUsername = String(body.newUsername || '').trim();
  const newPassword = String(body.newPassword || '');

  const row = db()
    .prepare('SELECT username, password_hash FROM admins WHERE username = ?')
    .get(currentUsername) as { username: string; password_hash: string } | undefined;

  if (!row || !checkPassword(currentPassword, row.password_hash)) {
    return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
  }

  const targetUsername = newUsername || currentUsername;
  if (targetUsername.length < 3) {
    return NextResponse.json({ error: 'Username must be at least 3 characters.' }, { status: 400 });
  }

  if (newPassword && newPassword.length < 4) {
    return NextResponse.json({ error: 'New password must be at least 4 characters.' }, { status: 400 });
  }

  const nextHash = newPassword ? passwordHash(newPassword) : row.password_hash;

  if (targetUsername !== currentUsername) {
    const exists = db().prepare('SELECT 1 FROM admins WHERE username = ?').get(targetUsername);
    if (exists) {
      return NextResponse.json({ error: 'That username is already taken.' }, { status: 409 });
    }
    db().prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)').run(targetUsername, nextHash);
    db().prepare('DELETE FROM admins WHERE username = ?').run(currentUsername);
  } else {
    db().prepare('UPDATE admins SET password_hash = ? WHERE username = ?').run(nextHash, currentUsername);
  }

  const token = createSession(targetUsername);
  const response = NextResponse.json({ success: true, username: targetUsername });
  response.cookies.set(sessionCookie(token, request));
  return response;
}
