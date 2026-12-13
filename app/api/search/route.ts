import { NextRequest, NextResponse } from 'next/server';
import { consumeRateLimit, findRecord } from '../../../lib/db';
import { isSameOrigin } from '../../../lib/auth';
import { isValidDate, LICENSE_PATTERN } from '../../../lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const subject = request.headers.get('x-real-ip') || 'local';
  if (!consumeRateLimit('search', subject, 30, 60_000)) return NextResponse.json({ error: 'Too many searches. Try again later.' }, { status: 429 });
  const body = await request.json().catch(() => null);
  const number = typeof body?.licenseNumber === 'string' ? body.licenseNumber.trim() : '';
  const dob = typeof body?.dob === 'string' ? body.dob.trim() : '';
  if (!LICENSE_PATTERN.test(number) || !isValidDate(dob)) return NextResponse.json({ error: 'Enter a valid license number and date of birth.' }, { status: 400 });
  const record = findRecord(number, dob);
  if (!record) return NextResponse.json({ error: 'No matching license record was found.' }, { status: 404 });
  return NextResponse.json({ url: `/verify/${record.token}` }, { headers: { 'Cache-Control': 'no-store' } });
}
