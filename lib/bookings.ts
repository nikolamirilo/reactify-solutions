import { randomBytes } from "crypto";
import { mkdirSync } from "fs";
import path from "path";
import Database from "better-sqlite3";

/**
 * Booked intro calls, kept in a SQLite file. The file and table are created
 * on first use. A unique index on the start time of confirmed calls means two
 * people can never book the same time, even when they click at the same moment.
 *
 * BOOKINGS_DB_PATH sets where the file lives (default: data/bookings.sqlite in
 * the app folder). On Coolify, put it on a persistent volume, or every deploy
 * starts with an empty file.
 */

export type Booking = {
  id: number;
  token: string;
  startAt: Date;
  endAt: Date;
  name: string;
  email: string;
  timezone: string;
  topic: string;
  note: string;
  status: "confirmed" | "cancelled";
  /** Goes up each time the call moves, so calendars update the same event. */
  sequence: number;
  /** The event in our Google Calendar, when Google Calendar is set up. */
  googleEventId: string | null;
  meetUrl: string | null;
};

export class SlotTakenError extends Error {}

const DB_PATH = path.resolve(process.env.BOOKINGS_DB_PATH || path.join(process.cwd(), "data", "bookings.sqlite"));

/** SQLite needs no outside service, so booking is always available. */
export const isBookingStoreConfigured = () => true;

let connection: Database.Database | null = null;

/** Opens the file on first use (not at build time) and sets up the table. */
function db() {
  if (connection) return connection;
  mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const sqlite = new Database(DB_PATH);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("busy_timeout = 5000");
  sqlite.exec(`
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
    CREATE UNIQUE INDEX IF NOT EXISTS call_bookings_one_per_slot
      ON call_bookings (start_at) WHERE status = 'confirmed';
    CREATE INDEX IF NOT EXISTS call_bookings_email ON call_bookings (email COLLATE NOCASE);
  `);
  connection = sqlite;
  return sqlite;
}

type Row = {
  id: number;
  token: string;
  start_at: number;
  end_at: number;
  name: string;
  email: string;
  timezone: string;
  topic: string;
  note: string;
  status: "confirmed" | "cancelled";
  sequence: number;
  google_event_id: string | null;
  meet_url: string | null;
};

const toBooking = (row: Row): Booking => ({
  id: row.id,
  token: row.token,
  startAt: new Date(row.start_at),
  endAt: new Date(row.end_at),
  name: row.name,
  email: row.email,
  timezone: row.timezone,
  topic: row.topic,
  note: row.note,
  status: row.status,
  sequence: row.sequence,
  googleEventId: row.google_event_id,
  meetUrl: row.meet_url,
});

const isUniqueViolation = (error: any) => error?.code === "SQLITE_CONSTRAINT_UNIQUE";
const validToken = (token: string) => /^[\w-]{20,64}$/.test(token);

/** Start times (epoch ms) of confirmed calls between two instants. */
export async function bookedStarts(from: Date, to: Date): Promise<Set<number>> {
  const rows = db()
    .prepare(`SELECT start_at FROM call_bookings WHERE status = 'confirmed' AND start_at >= ? AND start_at < ?`)
    .all(from.getTime(), to.getTime()) as { start_at: number }[];
  return new Set(rows.map((row) => row.start_at));
}

/** How many calls this email has booked that haven't happened yet. */
export async function upcomingCount(email: string): Promise<number> {
  const row = db()
    .prepare(
      `SELECT count(*) AS n FROM call_bookings
       WHERE status = 'confirmed' AND email = ? COLLATE NOCASE AND start_at > ?`
    )
    .get(email, Date.now()) as { n: number };
  return row.n;
}

export async function insertBooking(
  input: Omit<Booking, "id" | "token" | "status" | "sequence" | "googleEventId" | "meetUrl">
): Promise<Booking> {
  const token = randomBytes(24).toString("base64url");
  try {
    const row = db()
      .prepare(
        `INSERT INTO call_bookings (token, start_at, end_at, name, email, timezone, topic, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         RETURNING *`
      )
      .get(
        token,
        input.startAt.getTime(),
        input.endAt.getTime(),
        input.name,
        input.email,
        input.timezone,
        input.topic,
        input.note,
        Date.now()
      ) as Row;
    return toBooking(row);
  } catch (error) {
    if (isUniqueViolation(error)) throw new SlotTakenError("That time is already booked.");
    throw error;
  }
}

/** Remembers the Google Calendar event made for a call. */
export async function setGoogleEvent(token: string, eventId: string, meetUrl: string): Promise<Booking | null> {
  const row = db()
    .prepare(`UPDATE call_bookings SET google_event_id = ?, meet_url = ? WHERE token = ? RETURNING *`)
    .get(eventId, meetUrl || null, token) as Row | undefined;
  return row ? toBooking(row) : null;
}

export async function findBooking(token: string): Promise<Booking | null> {
  if (!validToken(token)) return null;
  const row = db().prepare(`SELECT * FROM call_bookings WHERE token = ?`).get(token) as Row | undefined;
  return row ? toBooking(row) : null;
}

/** Moves a confirmed call to a new time. Returns the call, or null if it wasn't confirmed. */
export async function rescheduleBookingByToken(token: string, startAt: Date, endAt: Date): Promise<Booking | null> {
  if (!validToken(token)) return null;
  try {
    const row = db()
      .prepare(
        `UPDATE call_bookings SET start_at = ?, end_at = ?, sequence = sequence + 1
         WHERE token = ? AND status = 'confirmed'
         RETURNING *`
      )
      .get(startAt.getTime(), endAt.getTime(), token) as Row | undefined;
    return row ? toBooking(row) : null;
  } catch (error) {
    if (isUniqueViolation(error)) throw new SlotTakenError("That time is already booked.");
    throw error;
  }
}

/** Cancels a confirmed call. Returns the call, or null if it wasn't confirmed. */
export async function cancelBookingByToken(token: string): Promise<Booking | null> {
  if (!validToken(token)) return null;
  const row = db()
    .prepare(
      `UPDATE call_bookings SET status = 'cancelled', cancelled_at = ?
       WHERE token = ? AND status = 'confirmed'
       RETURNING *`
    )
    .get(Date.now(), token) as Row | undefined;
  return row ? toBooking(row) : null;
}
