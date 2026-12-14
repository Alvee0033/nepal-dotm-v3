import type { RecordInput } from '../lib/validation';

export function DemoCard({
  record,
  qr,
  verifyUrl,
  useDefaultMedia = false,
}: {
  record: RecordInput;
  qr?: string;
  verifyUrl?: string;
  useDefaultMedia?: boolean;
}) {
  const photoSrc = record.photoData || (useDefaultMedia ? '/sample-photo.png' : '');
  const sigSrc = record.signatureData || (useDefaultMedia ? '/sample-sig.png' : '');

  return (
    <div className="demo-card-pair">
      <section className="print-sheet">
        <div
          className="tpl-card tpl-card-front"
          id="demo-card-front"
          aria-label="Front card preview"
        >
          <img
            className="tpl-bg"
            src="/card-front.png"
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
          />

          <span className="tpl-val" style={{ left: '15.44%', top: '21.75%', maxWidth: '24%' }}>{record.licenseNumber}</span>
          <span className="tpl-val" style={{ left: '16.07%', top: '26.60%' }}>{record.bloodGroup}</span>
          <span className="tpl-val" style={{ left: '15.60%', top: '64.15%' }}>{record.issueDate}</span>
          <span className="tpl-val" style={{ left: '15.60%', top: '69.25%' }}>{record.returnDate}</span>

          <span
            className="tpl-val tpl-wrap"
            style={{
              left: '44.60%',
              top: (record.name || '').length > 20 ? '25.50%' : '26.35%',
              maxWidth: '30%',
              fontSize: (record.name || '').length > 20 ? '1.65cqw' : undefined,
              lineHeight: (record.name || '').length > 20 ? 1.08 : undefined,
            }}
          >
            {record.name}
          </span>
          <span className="tpl-val tpl-wrap" style={{ left: '46.33%', top: '32.85%', maxWidth: '28%' }}>{record.address}</span>
          <span className="tpl-val" style={{ left: '55.77%', top: '44.75%', maxWidth: '19%' }}>{record.licenseOffice}</span>
          <span className="tpl-val" style={{ left: '46.41%', top: '51.40%', maxWidth: '28%' }}>{record.dob}</span>
          <span
            className="tpl-val tpl-wrap"
            style={{
              left: '48.20%',
              top: (record.parentSpouse || '').length > 18 ? '57.10%' : '57.90%',
              maxWidth: '28%',
              fontSize: (record.parentSpouse || '').length > 18 ? '1.60cqw' : undefined,
              lineHeight: (record.parentSpouse || '').length > 18 ? 1.08 : undefined,
            }}
          >
            {record.parentSpouse}
          </span>
          <span className="tpl-val" style={{ left: '54.99%', top: '64.55%', maxWidth: '20%' }}>{record.citizenshipNumber}</span>
          <span className="tpl-val" style={{ left: '51.87%', top: '70.85%', maxWidth: '23%' }}>{record.passportNumber}</span>
          <span className="tpl-val" style={{ left: '50.31%', top: '77.15%', maxWidth: '24%' }}>{record.contactNumber}</span>

          <span className="tpl-val" style={{ left: '87.99%', top: '64.55%', maxWidth: '10%' }}>{record.category}</span>

          <div className="tpl-photo" style={{ left: '76.05%', top: '19.71%', width: '17.94%', height: '35.31%' }}>
            {photoSrc ? <img src={photoSrc} alt="Holder portrait" loading="eager" decoding="sync" /> : <span>No photo</span>}
          </div>

          <div className="tpl-sig" style={{ left: '6.70%', top: '80.10%', width: '24.00%', height: '11.40%' }}>
            <img
              src={record.issuedBy && record.issuedBy.startsWith('data:image/') ? record.issuedBy : '/issued-by-sig.png'}
              alt="Issued by signature"
              loading="eager"
              decoding="sync"
            />
          </div>

          <div className="tpl-sig" style={{ left: '69.00%', top: '80.10%', width: '24.00%', height: '11.40%' }}>
            {sigSrc ? <img src={sigSrc} alt="Holder signature" loading="eager" decoding="sync" /> : null}
          </div>
        </div>
      </section>

      <section className="print-sheet">
        <div
          className="tpl-card tpl-card-back"
          id="demo-card-back"
          aria-label="Back card preview"
        >
          <img
            className="tpl-bg"
            src="/card-back.png"
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
          />

          {qr ? (
            <div className="tpl-back-qr">
              <img src={qr} alt="QR code to verification page" loading="eager" decoding="sync" />
            </div>
          ) : null}
        </div>
        {verifyUrl && <p className="qr-link">{verifyUrl}</p>}
      </section>
    </div>
  );
}
