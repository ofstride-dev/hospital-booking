import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createClient } from "@libsql/client";

const localPath = process.env.DATABASE_PATH || "./data/bookings.db";
const tursoUrl = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL;

if (!tursoUrl) {
  mkdirSync(dirname(localPath), { recursive: true });
}

export const db = createClient({
  url: tursoUrl || `file:${localPath}`,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

let schemaPromise: Promise<void> | null = null;

export function initDb(): Promise<void> {
  schemaPromise ??= (async () => {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        reference TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        doctor TEXT NOT NULL,
        appointment_date TEXT NOT NULL,
        appointment_time TEXT NOT NULL,
        reason TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        call_request_id TEXT,
        call_status TEXT NOT NULL DEFAULT 'pending',
        email_status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS call_logs (
        id TEXT PRIMARY KEY,
        booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
        call_request_id TEXT,
        recording_url TEXT,
        transcript TEXT,
        outcome TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    await db.execute(
      "CREATE INDEX IF NOT EXISTS idx_call_logs_booking_id ON call_logs(booking_id)"
    );
    await db.execute(
      "CREATE INDEX IF NOT EXISTS idx_call_logs_call_request_id ON call_logs(call_request_id)"
    );
    await db.execute("CREATE INDEX IF NOT EXISTS idx_bookings_phone ON bookings(phone)");
    await db.execute(
      "CREATE INDEX IF NOT EXISTS idx_bookings_call_request_id ON bookings(call_request_id)"
    );
  })();

  return schemaPromise;
}