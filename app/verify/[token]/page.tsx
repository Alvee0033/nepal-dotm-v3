import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { getRecordByToken } from '../../../lib/db';
import { SiteShell } from '../../../components/SiteShell';
import { DemoCard } from '../../../components/DemoCard';
import '../../../components/demo-card.css';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ token: string }> };

export default async function VerificationPage({ params }: Props) {
  const record = getRecordByToken((await params).token);
  if (!record) notFound();

  const requestHeaders = await headers();
  const host = requestHeaders.get('x-forwarded-host') || requestHeaders.get('host') || 'dotm.dlimsvr.com';
  const proto = requestHeaders.get('x-forwarded-proto') || 'https';
  const baseUrl = process.env.PUBLIC_BASE_URL || `${proto}://${host}`;
  const verifyUrl = `https://www.dlimss.com/dotm/${encodeURIComponent(record.token)}`;
  const qr = await QRCode.toDataURL(verifyUrl, { width: 240, margin: 1, errorCorrectionLevel: 'M' });

  const rows = [
    ['License no.:', record.licenseNumber], ['Name:', record.name], ['Parent/Spouse:', record.parentSpouse],
    ['Date of Birth:', record.dob], ['Passport No.:', record.passportNumber || '—'], ['Address:', record.address],
    ['License Office:', record.licenseOffice || '—'], ['Citizenship No.:', record.citizenshipNumber || '—'],
    ['Contact No.:', record.contactNumber || '—'], ['Issue Date:', record.issueDate],
    ['Return Date:', record.returnDate], ['Blood Group:', record.bloodGroup || '—'],
    ['Category:', record.category], ['Issued By:', record.issuedBy || '—'],
  ];

  return (
    <SiteShell>
      <main className="content-width result-main">
        <div className="verify-cards-wrap">
          <DemoCard record={record} qr={qr} />
        </div>
        <section className="result-panel" aria-labelledby="info-heading">
          <h1 id="info-heading">Information:</h1>
          {record.photoData ? (
            <img className="result-photo" src={record.photoData} alt="License holder portrait" />
          ) : (
            <div className="result-photo photo-placeholder" role="img" aria-label="No portrait uploaded">No photo</div>
          )}
          <dl className="result-grid">
            {rows.map(([label, value]) => (
              <div className="result-row" key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </section>
      </main>
    </SiteShell>
  );
}
