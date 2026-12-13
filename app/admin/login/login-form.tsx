'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(''); setLoading(true);
    try {
      const response = await fetch('/api/admin/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      const result = await response.json();
      if (!response.ok) setError(result.error || 'Sign in failed.');
      else router.replace('/admin');
    } catch { setError('Could not connect to the server.'); }
    finally { setLoading(false); }
  }

  return <main className="admin-login-page"><section className="admin-login-card">
    <div className="admin-eyebrow">DOTM NEPAL</div>
    <h1>Admin Sign In</h1>
    <p>Sign in to manage driving license records and QR cards.</p>
    <form onSubmit={submit}>
      <label htmlFor="username">Username</label><input id="username" name="username" autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} />
      <label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
      {error && <p className="admin-error" role="alert">{error}</p>}
      <button type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
    </form>
    <a href="/">Back to search</a>
  </section></main>;
}
