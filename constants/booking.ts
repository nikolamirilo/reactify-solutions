/**
 * Booking settings that are safe to ship to the browser.
 *
 * NEXT_PUBLIC_CALENDLY_URL is the public link to the 30-minute intro call.
 * The booking dialog reads free times from this event type through the
 * Calendly API, and falls back to this link when the API can't be reached.
 * The API token (CALENDLY_TOKEN) is server-only: see lib/calendly.ts.
 */
export const CALENDLY_URL =
  process.env.NEXT_PUBLIC_CALENDLY_URL ||
  "https://calendly.com/reactify-developer/30min";

/** The link without the protocol and event slug, e.g. "calendly.com/reactify-developer". */
export const CALENDLY_LABEL = CALENDLY_URL.replace(/^https?:\/\//, "").replace(
  /\/[^/]+\/?$/,
  ""
);

export const BOOKING_TOPICS = [
  { id: "apps", label: "Web or mobile app", about: "your app" },
  { id: "agents", label: "AI agent", about: "your AI agent" },
  { id: "backend", label: "Backend & data", about: "your backend and data" },
  { id: "models", label: "Own model or servers", about: "running your own model" },
  { id: "unsure", label: "Not sure yet", about: "what you are building" },
] as const;

export type BookingTopic = (typeof BOOKING_TOPICS)[number]["id"];

export const topicLabel = (id: string) =>
  BOOKING_TOPICS.find((t) => t.id === id)?.label ?? "Not sure yet";
