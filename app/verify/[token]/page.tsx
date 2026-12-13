import { notFound } from 'next/navigation';
import { getRecordByToken } from '../../../lib/db';
import { SiteShell } from '../../../components/SiteShell';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ token: string }> };

export default async function VerificationPage({ params }: Props) {
  const record = getRecordByToken((await params).token);
  if (!record) notFound();
  const rows = [
    ['License no.:', record.licenseNumber], ['Name:', record.name], ['Parent/Spouse:', record.parentSpouse],
    ['Date of Birth:', record.dob], ['Passport No.:', record.passportNumber || '—'], ['Address:', record.address],
    ['License Office:', record.licenseOffice || '—'], ['Citizenship No.:', record.citizenshipNumber || '—'],
    ['Contact No.:', record.contactNumber || '—'], ['Issue Date:', record.issueDate],
    ['Return Date:', record.returnDate], ['Blood Group:', record.bloodGroup || '—'],
    ['Category:', record.category], ['Issued By:', record.issuedBy || '—'],
  ];
  return <SiteShell><main className="content-width result-main"><section className="result-panel" aria-labelledby="info-heading">
    <h1 id="info-heading">Information:</h1>
    {record.photoData ? <img className="result-photo" src={record.photoData} alt="License holder portrait" /> : <div className="result-photo photo-placeholder" role="img" aria-label="No portrait uploaded">No photo</div>}
    <dl className="result-grid">{rows.map(([label, value]) => <div className="result-row" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </section></main></SiteShell>;
}
