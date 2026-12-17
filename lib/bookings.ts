import { randomBytes } from "crypto";
import { neon } from "@neondatabase/serverless";

/**
 * Booked intro calls, kept in the site's Postgres database (DATABASE_URL).
 * The table is created on first use. A unique index on the start time of
 * confirmed calls means two people can never book the same time, even when
 * they click at the same moment.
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

export const isBookingStoreConfigured = () => Boolean(process.env.DATABASE_URL);

const db = () => neon(process.env.DATABASE_URL!);

let ready: Promise<unknown> | null = null;
function ensureTable() {
  ready ??= (async () => {
    const sql = db();
    await sql`CREATE TABLE IF NOT EXISTS call_bookings (
      id SERIAL PRIMARY KEY,
      token TEXT NOT NULL UNIQUE,
      start_at TIMESTAMPTZ NOT NULL,
      end_at TIMESTAMPTZ NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      timezone TEXT NOT NULL,
      topic TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'confirmed',
      sequence INT NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      cancelled_at TIMESTAMPTZ
    )`;
    await sql`ALTER TABLE call_bookings ADD COLUMN IF NOT EXISTS google_event_id TEXT`;
    await sql`ALTER TABLE call_bookings ADD COLUMN IF NOT EXISTS meet_url TEXT`;
    await sql`CREATE UNIQUE INDEX IF NOT EXISTS call_bookings_one_per_slot
      ON call_bookings (start_at) WHERE status = 'confirmed'`;
  })().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

const toBooking = (row: Record<string, any>): Booking => ({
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
  sequence: row.sequence ?? 0,
  googleEventId: row.google_event_id ?? null,
  meetUrl: row.meet_url ?? null,
});

/** Start times (epoch ms) of confirmed calls between two instants. */
export async function bookedStarts(from: Date, to: Date): Promise<Set<number>> {
  await ensureTable();
  const rows = await db()`SELECT start_at FROM call_bookings
    WHERE status = 'confirmed' AND start_at >= ${from.toISOString()} AND start_at < ${to.toISOString()}`;
  return new Set(rows.map((row) => new Date(row.start_at).getTime()));
}

/** How many calls this email has booked that haven't happened yet. */
export async function upcomingCount(email: string): Promise<number> {
  await ensureTable();
  const rows = await db()`SELECT count(*)::int AS n FROM call_bookings
    WHERE status = 'confirmed' AND lower(email) = lower(${email}) AND start_at > now()`;
  return rows[0]?.n ?? 0;
}

export async function insertBooking(
  input: Omit<Booking, "id" | "token" | "status" | "sequence" | "googleEventId" | "meetUrl">
): Promise<Booking> {
  await ensureTable();
  const token = randomBytes(24).toString("base64url");
  try {
    const rows = await db()`INSERT INTO call_bookings
      (token, start_at, end_at, name, email, timezone, topic, note)
      VALUES (${token}, ${input.startAt.toISOString()}, ${input.endAt.toISOString()},
        ${input.name}, ${input.email}, ${input.timezone}, ${input.topic}, ${input.note})
      RETURNING *`;
    return toBooking(rows[0]);
  } catch (error: any) {
    if (error?.code === "23505") throw new SlotTakenError("That time is already booked.");
    throw error;
  }
}

/** Remembers the Google Calendar event made for a call. */
export async function setGoogleEvent(token: string, eventId: string, meetUrl: string): Promise<Booking | null> {
  await ensureTable();
  const rows = await db()`UPDATE call_bookings
    SET google_event_id = ${eventId}, meet_url = ${meetUrl || null}
    WHERE token = ${token}
    RETURNING *`;
  return rows[0] ? toBooking(rows[0]) : null;
}

export async function findBooking(token: string): Promise<Booking | null> {
  if (!/^[\w-]{20,64}$/.test(token)) return null;
  await ensureTable();
  const rows = await db()`SELECT * FROM call_bookings WHERE token = ${token}`;
  return rows[0] ? toBooking(rows[0]) : null;
}

/** Moves a confirmed call to a new time. Returns the call, or null if it wasn't confirmed. */
export async function rescheduleBookingByToken(token: string, startAt: Date, endAt: Date): Promise<Booking | null> {
  if (!/^[\w-]{20,64}$/.test(token)) return null;
  await ensureTable();
  try {
    const rows = await db()`UPDATE call_bookings
      SET start_at = ${startAt.toISOString()}, end_at = ${endAt.toISOString()}, sequence = sequence + 1
      WHERE token = ${token} AND status = 'confirmed'
      RETURNING *`;
    return rows[0] ? toBooking(rows[0]) : null;
  } catch (error: any) {
    if (error?.code === "23505") throw new SlotTakenError("That time is already booked.");
    throw error;
  }
}

/** Cancels a confirmed call. Returns the call, or null if it wasn't confirmed. */
export async function cancelBookingByToken(token: string): Promise<Booking | null> {
  if (!/^[\w-]{20,64}$/.test(token)) return null;
  await ensureTable();
  const rows = await db()`UPDATE call_bookings
    SET status = 'cancelled', cancelled_at = now()
    WHERE token = ${token} AND status = 'confirmed'
    RETURNING *`;
  return rows[0] ? toBooking(rows[0]) : null;
}
