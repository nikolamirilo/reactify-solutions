import { randomBytes } from "crypto";
import { db } from "@/lib/db";

/**
 * Booked intro calls, kept in the site's SQLite file (lib/db.ts). A unique
 * index on the start time of confirmed calls means two people can never book
 * the same time, even when they click at the same moment.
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

/** SQLite needs no outside service, so booking is always available. */
export const isBookingStoreConfigured = () => true;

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
