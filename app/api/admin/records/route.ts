import { NextRequest, NextResponse } from 'next/server';
import { createRecord, listRecords } from '../../../../lib/db';
import { getAdmin, isSameOrigin } from '../../../../lib/auth';
import { validateRecord } from '../../../../lib/validation';

export const runtime = 'nodejs';

export async function GET() {
  if (!await getAdmin()) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  return NextResponse.json({ records: listRecords() }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: NextRequest) {
  if (!await getAdmin()) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const { data, errors } = validateRecord(await request.json().catch(() => null));
  if (!data) return NextResponse.json({ errors }, { status: 400 });
  try {
    return NextResponse.json({ record: createRecord(data) }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes('UNIQUE')) return NextResponse.json({ errors: { licenseNumber: 'License number already exists.' } }, { status: 409 });
    console.error('Create record failed', error);
    return NextResponse.json({ error: 'Could not save record.' }, { status: 500 });
  }
}
