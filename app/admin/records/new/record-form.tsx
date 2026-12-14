'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import type { RecordInput } from '../../../../lib/validation';
import { DemoCard } from '../../../../components/DemoCard';
import { AdminShell } from '../../../../components/AdminShell';
import '../../../../components/demo-card.css';

const EMPTY_RECORD: RecordInput = {
  licenseNumber: '',
  name: '',
  parentSpouse: '',
  dob: '',
  passportNumber: '',
  address: '',
  issueDate: '',
  returnDate: '',
  bloodGroup: '',
  category: '',
  licenseOffice: '',
  citizenshipNumber: '',
  contactNumber: '',
  issuedBy: '',
  photoData: '',
  signatureData: '',
};

const DEMO_DEFAULTS: RecordInput = {
  licenseNumber: '09-03-20200186',
  name: 'AMRIT OLI',
  parentSpouse: 'OLI',
  dob: '1996-04-13',
  passportNumber: 'PA2143251',
  address: 'SALYAN,NEPAL',
  issueDate: '2020-05-25',
  returnDate: '2030-05-24',
  bloodGroup: 'A+',
  category: 'A,B',
  licenseOffice: 'SALYAN',
  citizenshipNumber: '5501700474',
  contactNumber: '9846637631',
  issuedBy: 'R. Oli',
  photoData: '',
  signatureData: '',
};

const identityFields: [keyof RecordInput, string, string?][] = [
  ['licenseNumber', 'License Number', 'text'],
  ['category', 'Category', 'text'],
  ['licenseOffice', 'License Office', 'text'],
  ['issueDate', 'Date of Issue (D.O.I.)', 'date'],
  ['returnDate', 'Date of Expiry (D.O.E.)', 'date'],
  ['issuedBy', 'Issued By (Optional)', 'text'],
];

const personalFields: [keyof RecordInput, string, string?][] = [
  ['name', 'Full Name', 'text'],
  ['parentSpouse', 'Father / Husband Name', 'text'],
  ['dob', 'Date of Birth', 'date'],
  ['bloodGroup', 'Blood Group', 'text'],
  ['address', 'Address', 'text'],
  ['citizenshipNumber', 'Citizenship Number', 'text'],
  ['passportNumber', 'Passport Number', 'text'],
  ['contactNumber', 'Contact Number', 'text'],
];

function mergeWithDefaults(form: RecordInput): RecordInput {
  return {
    licenseNumber: form.licenseNumber.trim() || DEMO_DEFAULTS.licenseNumber,
    name: form.name.trim() || DEMO_DEFAULTS.name,
    parentSpouse: form.parentSpouse.trim() || DEMO_DEFAULTS.parentSpouse,
    dob: form.dob.trim() || DEMO_DEFAULTS.dob,
    passportNumber: form.passportNumber.trim() || DEMO_DEFAULTS.passportNumber,
    address: form.address.trim() || DEMO_DEFAULTS.address,
    issueDate: form.issueDate.trim() || DEMO_DEFAULTS.issueDate,
    returnDate: form.returnDate.trim() || DEMO_DEFAULTS.returnDate,
    bloodGroup: form.bloodGroup.trim() || DEMO_DEFAULTS.bloodGroup,
    category: form.category.trim() || DEMO_DEFAULTS.category,
    licenseOffice: form.licenseOffice.trim() || DEMO_DEFAULTS.licenseOffice,
    citizenshipNumber: form.citizenshipNumber.trim() || DEMO_DEFAULTS.citizenshipNumber,
    contactNumber: form.contactNumber.trim() || DEMO_DEFAULTS.contactNumber,
    issuedBy: form.issuedBy.trim() || DEMO_DEFAULTS.issuedBy,
    photoData: form.photoData,
    signatureData: form.signatureData,
  };
}

function readUpload(file: File, onDone: (data: string) => void, onError: (message: string) => void) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return onError('Use PNG, JPG, or WebP.');
  if (file.size > 1_000_000) return onError('Image must be under 1 MB.');
  const reader = new FileReader();
  reader.onload = () => typeof reader.result === 'string' && onDone(reader.result);
  reader.readAsDataURL(file);
}

function readSignatureUpload(file: File, onDone: (data: string) => void, onError: (message: string) => void) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return onError('Use PNG, JPG, or WebP.');
  if (file.size > 2_000_000) return onError('Signature image must be under 2 MB.');
  const reader = new FileReader();
  reader.onload = () => {
    const raw = typeof reader.result === 'string' ? reader.result : '';
    if (!raw) return;
    const img = new Image();
    img.onload = () => {
      const maxW = 600;
      const scale = img.width > maxW ? maxW / img.width : 1;
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return onDone(raw);
      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;

      let minX = w, minY = h, maxX = -1, maxY = -1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
          if (a < 20) {
            d[i + 3] = 0;
            continue;
          }
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          // Remove white / light-grey paper background to transparent alpha
          if (lum > 185 && (maxC - minC) < 42) {
            d[i + 3] = 0;
          } else {
            // Crisp dark ink
            d[i] = Math.max(0, Math.round(r * 0.65));
            d[i + 1] = Math.max(0, Math.round(g * 0.65));
            d[i + 2] = Math.max(0, Math.round(b * 0.65));
            d[i + 3] = Math.min(255, Math.round(a * 1.15));
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);

      if (maxX >= minX && maxY >= minY) {
        const pad = 6;
        const cx = Math.max(0, minX - pad);
        const cy = Math.max(0, minY - pad);
        const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
        const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);
        const crop = document.createElement('canvas');
        crop.width = cw;
        crop.height = ch;
        const cctx = crop.getContext('2d');
        if (cctx) {
          cctx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
          return onDone(crop.toDataURL('image/png'));
        }
      }
      onDone(canvas.toDataURL('image/png'));
    };
    img.onerror = () => onDone(raw);
    img.src = raw;
  };
  reader.readAsDataURL(file);
}

export function RecordForm({
  username,
  initialRecord,
  editId,
}: {
  username: string;
  initialRecord?: RecordInput;
  editId?: number | null;
}) {
  const router = useRouter();
  const [form, setForm] = useState<RecordInput>(initialRecord || EMPTY_RECORD);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [previewQr, setPreviewQr] = useState('');

  const previewRecord = editId ? form : mergeWithDefaults(form);

  useEffect(() => {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://dotm.dlimsvr.com';
    const target = `${base}/verify/${encodeURIComponent(previewRecord.licenseNumber || 'sample')}`;
    QRCode.toDataURL(target, { width: 140, margin: 1, errorCorrectionLevel: 'M' }).then(setPreviewQr).catch(() => {});
  }, [previewRecord.licenseNumber]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = editId ? form : mergeWithDefaults(form);
      const url = editId ? `/api/admin/records/${editId}` : '/api/admin/records';
      const method = editId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(Object.values(data.errors || {}).join(' ') || data.error || 'Could not save record.');
        return;
      }
      const savedId = data.record?.id || editId;
      router.push(savedId ? `/admin/card/${savedId}` : '/admin/records');
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      username={username}
      active="new"
      title={editId ? 'Edit License Card' : 'New License Card'}
      subtitle={editId ? 'Update license details and preview live' : 'Leave any field blank to keep the default card data shown in the live preview'}
    >
      <div className="adm-split">
        <section className="adm-card">
          <div className="adm-card-head">
            <h2>{editId ? 'Update License Details' : 'Driver & License Details'}</h2>
            {!editId && <span className="adm-badge">Defaults Ready</span>}
          </div>
          <div className="adm-card-body">
            <form onSubmit={save}>
              <div className="adm-form-section">
                <h3 className="adm-form-section-title">License &amp; Office</h3>
                <div className="adm-form-grid">
                  {identityFields.map(([key, label, type]) => (
                    <div className="adm-field" key={key}>
                      <label>{label}</label>
                      <input
                        type={type || 'text'}
                        placeholder={!editId && type !== 'date' ? `Default: ${DEMO_DEFAULTS[key]}` : undefined}
                        value={form[key] || ''}
                        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-form-section">
                <h3 className="adm-form-section-title">Holder &amp; Contact</h3>
                <div className="adm-form-grid">
                  {personalFields.map(([key, label, type]) => (
                    <div className="adm-field" key={key}>
                      <label>{label}</label>
                      <input
                        type={type || 'text'}
                        placeholder={!editId && type !== 'date' ? `Default: ${DEMO_DEFAULTS[key]}` : undefined}
                        value={form[key] || ''}
                        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-form-section">
                <h3 className="adm-form-section-title">Portrait &amp; Signature</h3>
                <div className="adm-form-grid">
                  <div className="adm-field">
                    <label>Portrait Photo (Optional — uses default if empty)</label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => e.target.files?.[0] && readUpload(e.target.files[0], (photoData) => setForm((f) => ({ ...f, photoData })), setError)}
                    />
                  </div>
                  <div className="adm-field">
                    <label>Holder Signature (Optional — auto-extracts ink)</label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => e.target.files?.[0] && readSignatureUpload(e.target.files[0], (signatureData) => setForm((f) => ({ ...f, signatureData })), setError)}
                    />
                  </div>
                </div>
              </div>

              {error && <p className="admin-error">{error}</p>}

              <div style={{ marginTop: 18, display: 'flex', gap: 10 }}>
                <button type="submit" className="admin-primary" disabled={saving}>
                  {saving ? 'Saving...' : editId ? 'Save Changes & View Card' : 'Create License & Generate QR'}
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="adm-preview-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8 }}>
            <div>
              <strong style={{ fontSize: 14 }}>Live Card Preview</strong>
              <span style={{ fontSize: 12, color: 'var(--adm-muted)', marginLeft: 8 }}>Front &amp; Back</span>
            </div>
            <button type="button" onClick={() => window.print()} className="adm-btn-orange adm-no-print" style={{ padding: '6px 12px', fontSize: 12 }}>
              Download PDF
            </button>
          </div>
          <DemoCard record={previewRecord} qr={previewQr} useDefaultMedia={!editId} />
        </section>
      </div>
    </AdminShell>
  );
}
