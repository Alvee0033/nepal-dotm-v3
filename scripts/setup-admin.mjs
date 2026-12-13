import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { randomBytes, scryptSync } from 'node:crypto';

const username = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
if (!/^[a-z0-9._-]{3,80}$/.test(username) || password.length < 12) {
  console.error('Set ADMIN_USERNAME (3–80 safe characters) and ADMIN_PASSWORD (at least 12 characters).');
  process.exit(1);
}
const file = process.env.DATABASE_PATH || join(process.cwd(), 'data', 'nepal3.sqlite');
mkdirSync(dirname(file), { recursive: true });
const db = new Database(file);
db.exec('CREATE TABLE IF NOT EXISTS admins (username TEXT PRIMARY KEY, password_hash TEXT NOT NULL)');
const salt = randomBytes(16).toString('hex');
const hash = scryptSync(password, salt, 64).toString('hex');
db.prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?) ON CONFLICT(username) DO UPDATE SET password_hash = excluded.password_hash').run(username, `${salt}:${hash}`);
db.close();
console.log(`Admin ${username} is ready. Password was not printed.`);
