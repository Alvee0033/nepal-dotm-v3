'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AdminShell } from '../../../components/AdminShell';

export function SettingsForm({ username }: { username: string }) {
  const router = useRouter();
  const [newUsername, setNewUsername] = useState(username);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newUsername: newUsername.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to update credentials.');
        return;
      }
      setMessage('Credentials updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      username={username}
      active="settings"
      title="Admin Settings"
      subtitle="Update your administrator username and password"
    >
      <section className="adm-card" style={{ maxWidth: 520 }}>
        <div className="adm-card-head">
          <h2>Account Security</h2>
        </div>
        <div className="adm-card-body">
          <form onSubmit={save}>
            <div className="adm-form-grid" style={{ gridTemplateColumns: '1fr' }}>
              <div className="adm-field">
                <label>Username</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  required
                />
              </div>
              <div className="adm-field">
                <label>Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  required
                />
              </div>
              <div className="adm-field">
                <label>New Password (leave blank to keep current)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 4 characters"
                />
              </div>
            </div>

            {error && <p className="admin-error">{error}</p>}
            {message && <p className="admin-success">{message}</p>}

            <div style={{ marginTop: 16 }}>
              <button type="submit" className="admin-primary" disabled={saving}>
                {saving ? 'Updating...' : 'Save Credentials'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </AdminShell>
  );
}
