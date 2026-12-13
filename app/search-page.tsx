'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SiteShell } from '../components/SiteShell';
import { isValidDate, LICENSE_PATTERN } from '../lib/validation';

function SearchIcon() {
  return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg>;
}

export function SearchPage() {
  const router = useRouter();
  const [dob, setDob] = useState('');
  const [license, setLicense] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const dobError = submitted && !isValidDate(dob) ? 'Enter a valid date in YYYY-MM-DD format.' : '';
  const licenseError = submitted && !LICENSE_PATTERN.test(license) ? 'Use the XX-XX-XXXXXXXX format.' : '';
  const captchaError = submitted && captcha.trim().toLowerCase() !== '5br4a' ? 'Enter the captcha shown above.' : '';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setMessage('');
    if (!isValidDate(dob) || !LICENSE_PATTERN.test(license) || captcha.trim().toLowerCase() !== '5br4a') {
      return;
    }
    setLoading(true);
    try {
      const response = await fetch('/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dob, licenseNumber: license }) });
      const result = await response.json();
      if (!response.ok) setMessage(result.error || 'Search failed. Please try again.');
      else router.push(result.url);
    } catch {
      setMessage('Could not reach the local demo database. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SiteShell>
      <main className="content-width">
        <section className="search-panel" aria-labelledby="search-heading">
          <h1 id="search-heading">Smart-Card License Search</h1>
          <form onSubmit={submit} noValidate>
            <div className="form-row">
              <div className="field">
                <label htmlFor="dob">Date of Birth</label>
                <div className="required-input"><input id="dob" name="dateofbirthbs" type="text" inputMode="numeric" maxLength={10} autoComplete="bday" placeholder="Date of Birth (YYYY-MM-DD) AD:" value={dob} onChange={(event) => setDob(event.target.value)} aria-invalid={!!dobError} aria-describedby={dobError ? 'dob-error' : undefined} /><span aria-hidden="true">*</span></div>
                {dobError && <p className="field-error" id="dob-error">{dobError}</p>}
              </div>
              <div className="field">
                <label htmlFor="license">License Number</label>
                <div className="required-input"><input id="license" name="txtverify" type="text" maxLength={14} placeholder="XX-XX-XXXXXXXX" value={license} onChange={(event) => setLicense(event.target.value)} aria-invalid={!!licenseError} aria-describedby={licenseError ? 'license-error' : undefined} /><span aria-hidden="true">*</span></div>
                {licenseError && <p className="field-error" id="license-error">{licenseError}</p>}
              </div>
            </div>
            <div className="captcha-image" role="img" aria-label="Demo captcha text: 5br4a"><span>5br4a</span></div>
            <div className="field captcha-field">
              <label className="sr-only" htmlFor="captcha">Captcha</label>
              <input id="captcha" name="captcha" type="text" placeholder="Captcha" value={captcha} onChange={(event) => setCaptcha(event.target.value)} aria-invalid={!!captchaError} aria-describedby={captchaError ? 'captcha-error' : undefined} />
              {captchaError && <p className="field-error" id="captcha-error">{captchaError}</p>}
            </div>
            <button className="search-button" type="submit" disabled={loading}><SearchIcon /><span>{loading ? 'Searching…' : 'Search License'}</span></button>
            {message && <p className="status-message" role="status">{message}</p>}
          </form>
        </section>
      </main>

    </SiteShell>
  );
}
