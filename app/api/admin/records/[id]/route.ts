import { NextRequest, NextResponse } from 'next/server';
import { deleteRecord, updateRecord } from '../../../../../lib/db';
import { getAdmin, isSameOrigin } from '../../../../../lib/auth';
import { validateRecord } from '../../../../../lib/validation';

export const runtime = 'nodejs';
type Context = { params: Promise<{ id: string }> };

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function PUT(request: NextRequest, context: Context) {
  if (!await getAdmin()) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
  const { data, errors } = validateRecord(await request.json().catch(() => null));
  if (!data) return NextResponse.json({ errors }, { status: 400 });
  try {
    const record = updateRecord(id, data);
    return record ? NextResponse.json({ record }) : NextResponse.json({ error: 'Not found.' }, { status: 404 });
  } catch (error) {
    if (error instanceof Error && error.message.includes('UNIQUE')) return NextResponse.json({ errors: { licenseNumber: 'License number already exists.' } }, { status: 409 });
    console.error('Update record failed', error);
    return NextResponse.json({ error: 'Could not save record.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  if (!await getAdmin()) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
  return deleteRecord(id) ? NextResponse.json({ deleted: true }) : NextResponse.json({ error: 'Not found.' }, { status: 404 });
}
