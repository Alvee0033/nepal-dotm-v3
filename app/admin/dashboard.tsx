'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { DemoRecord } from '../../lib/db';
import { AdminShell } from '../../components/AdminShell';

export function Dashboard({ username }: { username: string }) {
  const [records, setRecords] = useState<DemoRecord[]>([]);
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

  const withPhotos = records.filter((r) => Boolean(r.photoData)).length;
  const latest = records[0];

  return (
    <AdminShell
      username={username}
      active="dashboard"
      title="Dashboard"
      subtitle="Overview of driving license records and verification cards"
    >
      <div className="adm-kpis">
        <div className="adm-kpi">
          <span>Total Licenses</span>
          <strong>{records.length}</strong>
          <small>Active in database</small>
        </div>
        <div className="adm-kpi">
          <span>With Portrait</span>
          <strong>{withPhotos}</strong>
          <small>{records.length ? Math.round((withPhotos / records.length) * 100) : 0}% complete</small>
        </div>
        <div className="adm-kpi">
          <span>Latest License</span>
          <strong style={{ fontSize: 16 }}>{latest ? latest.licenseNumber : '—'}</strong>
          <small>{latest ? latest.name : 'No records yet'}</small>
        </div>
        <div className="adm-kpi">
          <span>System Status</span>
          <strong style={{ fontSize: 18, color: '#166534' }}>Online</strong>
          <small>QR Verification Ready</small>
        </div>
      </div>

      {message && <p className="admin-success" role="status">{message}</p>}

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Recent Records ({records.length})</h2>
          <Link href="/admin/records" className="adm-btn-outline">View Full Directory &rarr;</Link>
        </div>

        {loading ? (
          <div className="adm-card-body" style={{ color: 'var(--adm-muted)' }}>Loading records...</div>
        ) : records.length === 0 ? (
          <div className="adm-card-body">
            <p style={{ margin: '0 0 12px', color: 'var(--adm-muted)' }}>No license records yet.</p>
            <Link href="/admin/records/new" className="adm-btn-orange">+ Create First Card</Link>
          </div>
        ) : (
          <>
            <div className="adm-mobile-list">
              {records.slice(0, 10).map((record) => (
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
                      <div className="adm-mobile-meta" style={{ margin: 0 }}>DOB: {record.dob} · Office: {record.licenseOffice || '—'}</div>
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
                    <th>Category</th>
                    <th>Office</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.slice(0, 10).map((record) => (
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
                      <td><span className="adm-badge">{record.category || 'A,B'}</span></td>
                      <td>{record.licenseOffice || '—'}</td>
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
