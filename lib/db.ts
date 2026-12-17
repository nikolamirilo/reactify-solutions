import { mkdirSync } from "fs";
import path from "path";
import Database from "better-sqlite3";

/**
 * The site's one database: a SQLite file holding testimonials and booked
 * calls. The file and its tables are created on first use.
 *
 * DB_PATH sets where the file lives (default: data/site.sqlite in the app
 * folder, which a redeploy wipes). On Coolify, point it at the persistent
 * volume: DB_PATH=/var/lib/sqlite/database.sqlite
 */
export const DB_PATH = path.resolve(process.env.DB_PATH || path.join(process.cwd(), "data", "site.sqlite"));

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS testimonials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullname TEXT NOT NULL,
    profession TEXT NOT NULL,
    content TEXT NOT NULL,
    rate INTEGER NOT NULL,
    created_at INTEGER NOT NULL          -- epoch ms
  );

  CREATE TABLE IF NOT EXISTS call_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT NOT NULL UNIQUE,
    start_at INTEGER NOT NULL,           -- epoch ms
    end_at INTEGER NOT NULL,             -- epoch ms
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    timezone TEXT NOT NULL,
    topic TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'confirmed',
    sequence INTEGER NOT NULL DEFAULT 0,
    google_event_id TEXT,
    meet_url TEXT,
    created_at INTEGER NOT NULL,         -- epoch ms
    cancelled_at INTEGER
  );
  -- Two people can never book the same time, even when they click at once.
  CREATE UNIQUE INDEX IF NOT EXISTS call_bookings_one_per_slot
    ON call_bookings (start_at) WHERE status = 'confirmed';
  CREATE INDEX IF NOT EXISTS call_bookings_email ON call_bookings (email COLLATE NOCASE);
`;

let connection: Database.Database | null = null;

/** Opens the file on first use (never at build time) and creates the tables. */
export function db() {
  if (connection) return connection;
  mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const sqlite = new Database(DB_PATH);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("busy_timeout = 5000");
  sqlite.exec(SCHEMA);
  connection = sqlite;
  return sqlite;
}
