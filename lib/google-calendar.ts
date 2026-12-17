/**
 * Google Calendar for booked calls (optional, free API).
 *
 * When the GOOGLE_* variables are set:
 * - free times skip anything that is busy in our Google Calendar;
 * - each booking becomes an event there with its own Google Meet link, and
 *   Google sends the visitor the invite;
 * - moving or cancelling a call updates or deletes that event, and Google
 *   tells the visitor.
 *
 * Auth is OAuth with a refresh token for our own Google account: run
 * `node scripts/google-calendar-auth.mjs` once to get it. Server-only.
 */

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";
const REFRESH_TOKEN = process.env.GOOGLE_REFRESH_TOKEN || "";
/** "primary" is the main calendar of the account the refresh token belongs to. */
const CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID || "primary";

const API = "https://www.googleapis.com/calendar/v3";

export const isGoogleCalendarConfigured = () => Boolean(CLIENT_ID && CLIENT_SECRET && REFRESH_TOKEN);

export class GoogleCalendarError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

let token: { value: string; expires: number } | null = null;

async function accessToken() {
  if (token && token.expires > Date.now() + 60_000) return token.value;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: REFRESH_TOKEN,
    }),
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new GoogleCalendarError(res.status, `Google sign-in failed: ${body.error ?? res.status}`);
  token = { value: body.access_token, expires: Date.now() + (body.expires_in ?? 3600) * 1000 };
  return token.value;
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${await accessToken()}`,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new GoogleCalendarError(res.status, `Google Calendar ${method} ${path.split("?")[0]}: ${data?.error?.message ?? res.status}`);
  }
  return data as T;
}

const calendarPath = `/calendars/${encodeURIComponent(CALENDAR_ID)}`;

/** Busy periods in our calendar between two instants, as [start, end) in epoch ms. */
export async function busyPeriods(from: Date, to: Date): Promise<[number, number][]> {
  const data = await call<{ calendars: Record<string, { busy?: { start: string; end: string }[]; errors?: unknown[] }> }>(
    "POST",
    "/freeBusy",
    { timeMin: from.toISOString(), timeMax: to.toISOString(), items: [{ id: CALENDAR_ID }] }
  );
  const calendar = Object.values(data.calendars ?? {})[0];
  if (calendar?.errors?.length) throw new GoogleCalendarError(400, `Google free/busy: ${JSON.stringify(calendar.errors)}`);
  return (calendar?.busy ?? []).map((b) => [Date.parse(b.start), Date.parse(b.end)]);
}

/** True when [start, end) overlaps any busy period. */
export const overlapsBusy = (start: number, end: number, busy: [number, number][]) =>
  busy.some(([s, e]) => start < e && s < end);

type GoogleEvent = { id: string; hangoutLink?: string; conferenceData?: { entryPoints?: { entryPointType: string; uri: string }[] } };

const meetLink = (event: GoogleEvent) =>
  event.hangoutLink ?? event.conferenceData?.entryPoints?.find((p) => p.entryPointType === "video")?.uri ?? "";

/** Creates the call in our calendar with a Google Meet link. Google emails the invite to the guest. */
export async function createCallEvent(input: {
  requestId: string;
  start: Date;
  end: Date;
  summary: string;
  description: string;
  guest: { name: string; email: string };
}): Promise<{ eventId: string; meetUrl: string }> {
  let event = await call<GoogleEvent>(
    "POST",
    `${calendarPath}/events?conferenceDataVersion=1&sendUpdates=all`,
    {
      summary: input.summary,
      description: input.description,
      start: { dateTime: input.start.toISOString() },
      end: { dateTime: input.end.toISOString() },
      attendees: [{ email: input.guest.email, displayName: input.guest.name }],
      conferenceData: {
        createRequest: { requestId: input.requestId, conferenceSolutionKey: { type: "hangoutsMeet" } },
      },
      guestsCanModify: false,
      reminders: { useDefault: true },
    }
  );
  // Google usually returns the Meet link at once; if it is still being made, ask once more.
  if (!meetLink(event)) {
    await new Promise((r) => setTimeout(r, 1500));
    event = await call<GoogleEvent>("GET", `${calendarPath}/events/${encodeURIComponent(event.id)}`);
  }
  return { eventId: event.id, meetUrl: meetLink(event) };
}

/** Moves the event. Google emails the guest the new time. */
export async function moveCallEvent(eventId: string, start: Date, end: Date) {
  await call("PATCH", `${calendarPath}/events/${encodeURIComponent(eventId)}?sendUpdates=all`, {
    start: { dateTime: start.toISOString() },
    end: { dateTime: end.toISOString() },
  });
}

/** Deletes the event. Google emails the guest that it is cancelled. */
export async function cancelCallEvent(eventId: string) {
  try {
    await call("DELETE", `${calendarPath}/events/${encodeURIComponent(eventId)}?sendUpdates=all`);
  } catch (error) {
    // Already deleted in the calendar by hand: nothing left to do.
    if (error instanceof GoogleCalendarError && (error.status === 404 || error.status === 410)) return;
    throw error;
  }
}
