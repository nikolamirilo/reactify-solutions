/** What a visitor can say the call is about. Shown in the booking dialog and the emails. */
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
