'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { DemoRecord } from '../../../lib/db';
import { AdminShell } from '../../../components/AdminShell';

export function Directory({ username }: { username: string }) {
  const [records, setRecords] = useState<DemoRecord[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/records');
      if (res.ok) {
        const data = await res.json();
        setRecords(data.records || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(record: DemoRecord) {
    if (!window.confirm(`Delete license ${record.licenseNumber}?`)) return;
    const res = await fetch(`/api/admin/records/${record.id}`, { method: 'DELETE' });
    if (res.ok) {
      setMessage(`Deleted ${record.licenseNumber}.`);
      await load();
    }
  }

  const q = query.trim().toLowerCase();
  const filtered = q
    ? records.filter((r) =>
        [r.licenseNumber, r.name, r.dob, r.citizenshipNumber, r.contactNumber, r.licenseOffice]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      )
    : records;

  return (
    <AdminShell
      username={username}
      active="records"
      title="License Directory"
      subtitle="Search, view, edit, download QR cards, or remove records"
    >
      {message && <p className="admin-success" role="status">{message}</p>}

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>All Records ({filtered.length})</h2>
          <input
            type="search"
            className="adm-search"
            placeholder="Search license no, name, DOB, phone..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="adm-card-body" style={{ color: 'var(--adm-muted)' }}>Loading directory...</div>
        ) : filtered.length === 0 ? (
          <div className="adm-card-body" style={{ color: 'var(--adm-muted)' }}>No matching records found.</div>
        ) : (
          <>
            <div className="adm-mobile-list">
              {filtered.map((record) => (
                <article className="adm-mobile-item" key={record.id}>
                  <div className="adm-mobile-item-top">
                    <span className="adm-mono">{record.licenseNumber}</span>
                    <span className="adm-badge">{record.category || 'A,B'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '4px 0 6px' }}>
                    <img
                      src={record.photoData || '/sample-photo.png'}
                      alt={record.name}
                      style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover', objectPosition: 'center top', border: '1px solid #cbd5e1', flexShrink: 0 }}
                    />
                    <div>
                      <h3 style={{ margin: 0 }}>{record.name}</h3>
                      <div className="adm-mobile-meta" style={{ margin: 0 }}>
                        DOB: {record.dob} · Phone: {record.contactNumber || '—'} · Office: {record.licenseOffice || '—'}
                      </div>
                    </div>
                  </div>
                  <div className="adm-actions">
                    <Link href={`/admin/card/${record.id}`} className="adm-act adm-act-primary">Card / QR</Link>
                    <a href={`/verify/${record.token}`} target="_blank" rel="noreferrer" className="adm-act">Verify</a>
                    <Link href={`/admin/records/new?edit=${record.id}`} className="adm-act">Edit</Link>
                    <button type="button" onClick={() => remove(record)} className="adm-act adm-act-danger">Delete</button>
                  </div>
                </article>
              ))}
            </div>

            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>License No.</th>
                    <th>Holder Name</th>
                    <th>DOB</th>
                    <th>Citizenship / Phone</th>
                    <th>Category</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((record) => (
                    <tr key={record.id}>
                      <td><span className="adm-mono">{record.licenseNumber}</span></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img
                            src={record.photoData || '/sample-photo.png'}
                            alt={record.name}
                            style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover', objectPosition: 'center top', border: '1px solid #cbd5e1', flexShrink: 0 }}
                          />
                          <strong>{record.name}</strong>
                        </div>
                      </td>
                      <td>{record.dob}</td>
                      <td>{record.citizenshipNumber || '—'} / {record.contactNumber || '—'}</td>
                      <td><span className="adm-badge">{record.category || 'A,B'}</span></td>
                      <td>
                        <div className="adm-actions" style={{ justifyContent: 'flex-end' }}>
                          <Link href={`/admin/card/${record.id}`} className="adm-act adm-act-primary">Card / QR</Link>
                          <a href={`/verify/${record.token}`} target="_blank" rel="noreferrer" className="adm-act">Verify</a>
                          <Link href={`/admin/records/new?edit=${record.id}`} className="adm-act">Edit</Link>
                          <button type="button" onClick={() => remove(record)} className="adm-act adm-act-danger">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </AdminShell>
  );
}
