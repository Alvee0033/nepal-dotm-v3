import 'server-only';
import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { randomBytes, scryptSync } from 'node:crypto';
import type { RecordInput } from './validation';

export type DemoRecord = RecordInput & { id: number; token: string; createdAt: string; updatedAt: string };

const file = process.env.DATABASE_PATH || join(process.cwd(), 'data', 'nepal3.sqlite');
const globalDb = globalThis as typeof globalThis & { nepalDemoDb?: Database.Database };

export function db(): Database.Database {
  if (!globalDb.nepalDemoDb) {
    mkdirSync(dirname(file), { recursive: true });
    const connection = new Database(file);
    connection.pragma('journal_mode = WAL');
    connection.pragma('foreign_keys = ON');
    connection.exec(`
      CREATE TABLE IF NOT EXISTS admins (username TEXT PRIMARY KEY, password_hash TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, username TEXT NOT NULL REFERENCES admins(username) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS rate_limits (bucket TEXT NOT NULL, subject TEXT NOT NULL, count INTEGER NOT NULL, reset_at INTEGER NOT NULL, PRIMARY KEY(bucket, subject));
      CREATE TABLE IF NOT EXISTS records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token TEXT NOT NULL UNIQUE,
        licenseNumber TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        parentSpouse TEXT NOT NULL,
        dob TEXT NOT NULL,
        passportNumber TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL,
        issueDate TEXT NOT NULL,
        returnDate TEXT NOT NULL,
        bloodGroup TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL,
        licenseOffice TEXT NOT NULL DEFAULT '',
        citizenshipNumber TEXT NOT NULL DEFAULT '',
        contactNumber TEXT NOT NULL DEFAULT '',
        issuedBy TEXT NOT NULL DEFAULT '',
        photoData TEXT NOT NULL DEFAULT '',
        signatureData TEXT NOT NULL DEFAULT '',
        createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_records_lookup ON records(licenseNumber, dob);
    `);
    const columns = new Set((connection.pragma('table_info(records)') as { name: string }[]).map((column) => column.name));
    for (const name of ['licenseOffice', 'citizenshipNumber', 'contactNumber', 'issuedBy', 'signatureData']) {
      if (!columns.has(name)) connection.exec(`ALTER TABLE records ADD COLUMN ${name} TEXT NOT NULL DEFAULT ''`);
    }
    const adminCount = (connection.prepare('SELECT COUNT(*) AS c FROM admins').get() as { c: number }).c;
    if (adminCount === 0) {
      const defUser = process.env.ADMIN_USERNAME || 'admin';
      const defPass = process.env.ADMIN_PASSWORD || 'admin123';
      const salt = randomBytes(16).toString('hex');
      const hash = `${salt}:${scryptSync(defPass, salt, 64).toString('hex')}`;
      connection.prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)').run(defUser, hash);
    }
    globalDb.nepalDemoDb = connection;
  }
  return globalDb.nepalDemoDb;
}

export function listRecords(): DemoRecord[] {
  return db().prepare('SELECT * FROM records ORDER BY updatedAt DESC, id DESC').all() as DemoRecord[];
}

export function getRecordById(id: number): DemoRecord | undefined {
  return db().prepare('SELECT * FROM records WHERE id = ?').get(id) as DemoRecord | undefined;
}

export function getRecordByToken(token: string): DemoRecord | undefined {
  if (!/^[a-f0-9]{40}$/.test(token)) return undefined;
  return db().prepare('SELECT * FROM records WHERE token = ?').get(token) as DemoRecord | undefined;
}

export function findRecord(licenseNumber: string, dob: string): Pick<DemoRecord, 'token'> | undefined {
  return db().prepare('SELECT token FROM records WHERE licenseNumber = ? AND dob = ?').get(licenseNumber, dob) as Pick<DemoRecord, 'token'> | undefined;
}

export function createRecord(data: RecordInput): DemoRecord {
  const token = randomBytes(20).toString('hex');
  const fields = Object.keys(data) as (keyof RecordInput)[];
  const values = fields.map((field) => data[field]);
  const result = db().prepare(`INSERT INTO records (token, ${fields.join(', ')}) VALUES (?, ${fields.map(() => '?').join(', ')})`).run(token, ...values);
  return getRecordById(Number(result.lastInsertRowid))!;
}

export function updateRecord(id: number, data: RecordInput): DemoRecord | undefined {
  const fields = Object.keys(data) as (keyof RecordInput)[];
  const values = fields.map((field) => data[field]);
  const result = db().prepare(`UPDATE records SET ${fields.map((field) => `${field} = ?`).join(', ')}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`).run(...values, id);
  return result.changes ? getRecordById(id) : undefined;
}

export function deleteRecord(id: number): boolean {
  return db().prepare('DELETE FROM records WHERE id = ?').run(id).changes > 0;
}

export function consumeRateLimit(bucket: string, subject: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const row = db().prepare('SELECT count, reset_at FROM rate_limits WHERE bucket = ? AND subject = ?').get(bucket, subject) as { count: number; reset_at: number } | undefined;
  if (!row || row.reset_at <= now) {
    db().prepare('INSERT INTO rate_limits (bucket, subject, count, reset_at) VALUES (?, ?, 1, ?) ON CONFLICT(bucket, subject) DO UPDATE SET count = 1, reset_at = excluded.reset_at').run(bucket, subject, now + windowMs);
    return true;
  }
  if (row.count >= limit) return false;
  db().prepare('UPDATE rate_limits SET count = count + 1 WHERE bucket = ? AND subject = ?').run(bucket, subject);
  return true;
}

export function clearRateLimit(bucket: string, subject: string): void {
  db().prepare('DELETE FROM rate_limits WHERE bucket = ? AND subject = ?').run(bucket, subject);
}
