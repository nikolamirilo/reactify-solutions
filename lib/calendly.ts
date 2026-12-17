/**
 * Server-only access to the Calendly API, for the booking dialog.
 *
 * Needs CALENDLY_TOKEN, a Calendly personal access token with the
 * event_types:read and scheduled_events:write scopes. Never expose it to the
 * browser: this module is only imported from server actions.
 *
 * The event type is the one whose public link is NEXT_PUBLIC_CALENDLY_URL,
 * unless CALENDLY_EVENT_TYPE_URI names it directly
 * (https://api.calendly.com/event_types/...).
 *
 * API reference:
 * https://developer.calendly.com/api-docs/calendly-api/event-types/list-event-type-available-times
 * https://developer.calendly.com/api-docs/calendly-api/scheduled-events/create-event-invitee
 */
import { CALENDLY_URL } from "@/constants/booking";

const API = "https://api.calendly.com";
/** How far ahead the dialog offers times. The API allows at most 31 days per request. */
const RANGE_DAYS = 30;
const EVENT_TYPE_TTL = 10 * 60_000;
const SLOTS_TTL = 60_000;

type Location = { kind: string; location?: string | null };
type Question = {
  name: string;
  type: string;
  position: number;
  enabled: boolean;
  required: boolean;
};
export type EventType = {
  uri: string;
  scheduling_url: string;
  duration: number;
  locations?: Location[] | null;
  custom_questions?: Question[] | null;
};

export class CalendlyError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: { message: string; parameter?: string }[]
  ) {
    super(message);
  }
}

const token = () => process.env.CALENDLY_TOKEN;
export const isCalendlyConfigured = () => Boolean(token());

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const url = path.startsWith(API) ? path : API + path;
  const res = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new CalendlyError(
      res.status,
      body?.message || body?.title || res.statusText,
      body?.details
    );
  }
  return body as T;
}

const normalize = (url: string) =>
  url.trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");

let eventTypeCache: { at: number; value: EventType } | null = null;

export async function getEventType(): Promise<EventType> {
  if (eventTypeCache && Date.now() - eventTypeCache.at < EVENT_TYPE_TTL) {
    return eventTypeCache.value;
  }
  let value: EventType | undefined;
  const pinned = process.env.CALENDLY_EVENT_TYPE_URI;
  if (pinned) {
    if (!pinned.startsWith(`${API}/event_types/`)) {
      throw new Error("CALENDLY_EVENT_TYPE_URI must be an https://api.calendly.com/event_types/... URI");
    }
    value = (await api<{ resource: EventType }>(pinned)).resource;
  } else {
    const me = await api<{ resource: { uri: string } }>("/users/me");
    const q = new URLSearchParams({ user: me.resource.uri, active: "true", count: "100" });
    const list = await api<{ collection: EventType[] }>(`/event_types?${q}`);
    const want = normalize(CALENDLY_URL);
    value = list.collection.find((e) => normalize(e.scheduling_url) === want);
    if (!value) {
      throw new Error(`No active Calendly event type has the link ${CALENDLY_URL}`);
    }
  }
  eventTypeCache = { at: Date.now(), value };
  return value;
}

let slotsCache: { at: number; value: string[] } | null = null;

/** Bookable start times (UTC, ISO 8601) for the next RANGE_DAYS days. */
export async function getAvailableTimes(): Promise<string[]> {
  if (slotsCache && Date.now() - slotsCache.at < SLOTS_TTL) return slotsCache.value;
  const eventType = await getEventType();
  // The start can't be in the past by the time Calendly reads it.
  const start = new Date(Date.now() + 60_000);
  const end = new Date(start.getTime() + RANGE_DAYS * 86_400_000);
  const q = new URLSearchParams({
    event_type: eventType.uri,
    start_time: start.toISOString(),
    end_time: end.toISOString(),
  });
  const res = await api<{ collection: { status: string; start_time: string }[] }>(
    `/event_type_available_times?${q}`
  );
  const value = res.collection
    .filter((slot) => slot.status === "available")
    // Calendly sends microseconds; three digits parse the same in every browser.
    .map((slot) => new Date(slot.start_time).toISOString());
  slotsCache = { at: Date.now(), value };
  return value;
}

/** Location kinds Calendly fills in by itself (a video link or a phone number it already has). */
const SELF_SERVE_KINDS = new Set([
  "zoom_conference",
  "google_conference",
  "microsoft_teams_conference",
  "webex_conference",
  "gotomeeting_conference",
  "inbound_call",
]);

/** The location to send with a booking: it has to match one on the event type. */
function pickLocation(locations: Location[] | null | undefined) {
  if (!locations?.length) return undefined;
  const selfServe = locations.find((l) => SELF_SERVE_KINDS.has(l.kind));
  if (selfServe) return { kind: selfServe.kind };
  const fixed = locations.find((l) => (l.kind === "physical" || l.kind === "custom") && l.location);
  if (fixed) return { kind: fixed.kind, location: fixed.location };
  return undefined;
}

export type BookingInput = {
  startTime: string;
  name: string;
  email: string;
  timezone: string;
  /** Goes into the event type's first free-text question, if it has one. */
  notes: string;
};

export async function createBooking(input: BookingInput) {
  const eventType = await getEventType();
  const body: Record<string, unknown> = {
    event_type: eventType.uri,
    start_time: input.startTime,
    invitee: { name: input.name, email: input.email, timezone: input.timezone },
  };
  const location = pickLocation(eventType.locations);
  if (location) body.location = location;
  const question = (eventType.custom_questions ?? [])
    .filter((q) => q.enabled && (q.type === "text" || q.type === "string"))
    .sort((a, b) => a.position - b.position)[0];
  if (question && input.notes) {
    body.questions_and_answers = [
      { question: question.name, answer: input.notes, position: question.position },
    ];
  }
  const res = await api<{ resource: { reschedule_url: string; cancel_url: string } }>(
    "/invitees",
    { method: "POST", body: JSON.stringify(body) }
  );
  // The booked time is gone now: the next visitor should not see it.
  slotsCache = null;
  return res.resource;
}
