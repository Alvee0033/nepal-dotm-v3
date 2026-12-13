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
  category: 'A,B',
  licenseOffice: '',
  citizenshipNumber: '',
  contactNumber: '',
  issuedBy: '',
  photoData: '',
  signatureData: '',
};

const textFields: [keyof RecordInput, string, string?][] = [
  ['licenseNumber', 'License Number', 'text'],
  ['name', 'Full Name', 'text'],
  ['parentSpouse', 'Father / Husband Name', 'text'],
  ['dob', 'Date of Birth', 'date'],
  ['passportNumber', 'Passport Number', 'text'],
  ['address', 'Address', 'text'],
  ['issueDate', 'Date of Issue (D.O.I.)', 'date'],
  ['returnDate', 'Date of Expiry (D.O.E.)', 'date'],
  ['bloodGroup', 'Blood Group', 'text'],
  ['category', 'Category', 'text'],
  ['licenseOffice', 'License Office', 'text'],
  ['citizenshipNumber', 'Citizenship Number', 'text'],
  ['contactNumber', 'Contact Number', 'text'],
  ['issuedBy', 'Issued By (Optional)', 'text'],
];

function readUpload(file: File, onDone: (data: string) => void, onError: (message: string) => void) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return onError('Use PNG, JPG, or WebP.');
  if (file.size > 1_000_000) return onError('Image must be under 1 MB.');
  const reader = new FileReader();
  reader.onload = () => typeof reader.result === 'string' && onDone(reader.result);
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

  useEffect(() => {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://dotm.dlimsvr.com';
    const target = `${base}/verify/${encodeURIComponent(form.licenseNumber || 'sample')}`;
    QRCode.toDataURL(target, { width: 140, margin: 1, errorCorrectionLevel: 'M' }).then(setPreviewQr).catch(() => {});
  }, [form.licenseNumber]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const url = editId ? `/api/admin/records/${editId}` : '/api/admin/records';
      const method = editId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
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
      subtitle="Enter license details, upload portrait & signature, and preview live"
    >
      <div className="adm-split">
        <section className="adm-card">
          <div className="adm-card-head">
            <h2>{editId ? 'Update License Details' : 'Driver & License Details'}</h2>
          </div>
          <div className="adm-card-body">
            <form onSubmit={save}>
              <div className="adm-form-grid">
                <div className="adm-field">
                  <label>Portrait Photo (PNG/JPG/WebP)</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => e.target.files?.[0] && readUpload(e.target.files[0], (photoData) => setForm((f) => ({ ...f, photoData })), setError)}
                  />
                </div>
                <div className="adm-field">
                  <label>Holder Signature (PNG/JPG/WebP)</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => e.target.files?.[0] && readUpload(e.target.files[0], (signatureData) => setForm((f) => ({ ...f, signatureData })), setError)}
                  />
                </div>

                {textFields.map(([key, label, type]) => (
                  <div className="adm-field" key={key}>
                    <label>{label}</label>
                    <input
                      type={type || 'text'}
                      value={form[key] || ''}
                      onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    />
                  </div>
                ))}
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <strong style={{ fontSize: 14 }}>Live Card Preview</strong>
            <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>Front &amp; Back</span>
          </div>
          <DemoCard record={form} qr={previewQr} />
        </section>
      </div>
    </AdminShell>
  );
}
