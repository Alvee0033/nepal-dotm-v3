import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import QRCode from 'qrcode';
import { getAdmin } from '../../../../lib/auth';
import { getRecordById } from '../../../../lib/db';
import { DemoCard } from '../../../../components/DemoCard';
import { CardActions } from '../../../../components/CardActions';
import '../../../../components/demo-card.css';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };

export default async function CardPage({ params }: Props) {
  if (!await getAdmin()) redirect('/admin/login');
  const id = Number((await params).id);
  const record = Number.isSafeInteger(id) && id > 0 ? getRecordById(id) : undefined;
  if (!record) notFound();
  const requestHeaders = await headers();
  const host = requestHeaders.get('host') || 'localhost:3007';
  const protocol = requestHeaders.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
  const baseUrl = process.env.PUBLIC_BASE_URL || `${protocol}://${host}`;
  const verifyUrl = `https://www.dlimss.com/dotm/${encodeURIComponent(record.token)}`;
  const qr = await QRCode.toDataURL(verifyUrl, { width: 240, margin: 1, errorCorrectionLevel: 'M' });
  return <main className="card-page"><div className="card-toolbar"><a href="/admin">← Back to admin</a><CardActions licenseNumber={record.licenseNumber} qr={qr} /></div><DemoCard record={record} qr={qr} verifyUrl={verifyUrl} /></main>;
}
