import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';

const base = process.env.TEST_BASE_URL || 'http://localhost:3007';
const password = process.env.ADMIN_PASSWORD;
if (!password) throw new Error('Set ADMIN_PASSWORD to the configured local admin password.');

const headers = { Origin: base, 'Content-Type': 'application/json' };
const unauthorized = await fetch(`${base}/api/admin/records`);
assert.equal(unauthorized.status, 401);

const login = await fetch(`${base}/api/admin/session`, { method: 'POST', headers, body: JSON.stringify({ username: process.env.ADMIN_USERNAME || 'admin', password }) });
assert.equal(login.status, 200, await login.text());
const cookie = login.headers.get('set-cookie')?.split(';')[0];
assert.ok(cookie);
const authedHeaders = { ...headers, Cookie: cookie };
const licenseNumber = `99-98-${String(randomInt(0, 100_000_000)).padStart(8, '0')}`;
const sampleImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL2WQAAAABJRU5ErkJggg==';
const record = { licenseNumber, name: 'API Demo', parentSpouse: 'Sample Parent', dob: '1990-01-01', passportNumber: 'DEMO', address: 'Sample Address', issueDate: '2025-01-01', returnDate: '2030-01-01', bloodGroup: 'O+', category: 'A, B', licenseOffice: 'Demo Office', citizenshipNumber: 'SAMPLE-123', contactNumber: '0000000000', issuedBy: 'Demo Staff', photoData: sampleImage, signatureData: sampleImage };
let id;
try {
  const invalid = await fetch(`${base}/api/admin/records`, { method: 'POST', headers: authedHeaders, body: JSON.stringify({ ...record, dob: '1990-02-31' }) });
  assert.equal(invalid.status, 400);
  const created = await fetch(`${base}/api/admin/records`, { method: 'POST', headers: authedHeaders, body: JSON.stringify(record) });
  if (created.status !== 201) throw new Error(`Record creation failed: ${created.status} ${await created.text()}`);
  const saved = (await created.json()).record;
  assert.equal(saved.licenseOffice, 'Demo Office');
  assert.equal(saved.signatureData, sampleImage);
  id = saved.id;
  const lookup = await fetch(`${base}/api/search`, { method: 'POST', headers, body: JSON.stringify({ licenseNumber, dob: record.dob }) });
  assert.equal(lookup.status, 200);
  assert.equal((await lookup.json()).url, `/verify/${saved.token}`);
  const updated = await fetch(`${base}/api/admin/records/${id}`, { method: 'PUT', headers: authedHeaders, body: JSON.stringify({ ...record, address: 'Updated Sample Address' }) });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).record.address, 'Updated Sample Address');
} finally {
  if (id) {
    const deleted = await fetch(`${base}/api/admin/records/${id}`, { method: 'DELETE', headers: authedHeaders });
    assert.equal(deleted.status, 200);
  }
}
const logout = await fetch(`${base}/api/admin/session`, { method: 'DELETE', headers: authedHeaders });
assert.equal(logout.status, 200);
console.log('API smoke checks passed.');
