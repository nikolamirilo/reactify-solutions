"use server";

import { sendEmail } from "@/actions";
import { topicLabel } from "@/constants/booking";
import {
  CalendlyError,
  createBooking,
  getAvailableTimes,
  getEventType,
  isCalendlyConfigured,
} from "@/lib/calendly";

export type SlotsResult =
  | { ok: true; slots: string[]; duration: number }
  | { ok: false; reason: "not_configured" | "error" };

export type BookResult =
  | { ok: true; rescheduleUrl: string; cancelUrl: string }
  | { ok: false; error: string; slotTaken?: boolean };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (s: unknown, max: number) => String(s ?? "").trim().slice(0, max);

const isTimeZone = (tz: string) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export async function getBookingSlots(): Promise<SlotsResult> {
  if (!isCalendlyConfigured()) return { ok: false, reason: "not_configured" };
  try {
    const [eventType, slots] = await Promise.all([getEventType(), getAvailableTimes()]);
    return { ok: true, slots, duration: eventType.duration };
  } catch (error) {
    console.error("Calendly availability failed", error);
    return { ok: false, reason: "error" };
  }
}

export async function bookCall(input: {
  startTime: string;
  name: string;
  email: string;
  timezone: string;
  topic: string;
  note: string;
  /** Honeypot: people never see this field, so it stays empty. */
  website?: string;
}): Promise<BookResult> {
  if (input.website) return { ok: false, error: "Something went wrong. Please try again." };
  if (!isCalendlyConfigured()) {
    return { ok: false, error: "Online booking is not available right now." };
  }

  const name = clip(input.name, 120);
  const email = clip(input.email, 254);
  const note = clip(input.note, 2000);
  const timezone = isTimeZone(input.timezone) ? input.timezone : "Europe/Berlin";
  const start = new Date(input.startTime);
  if (!name || !EMAIL.test(email)) {
    return { ok: false, error: "Please enter your name and a valid email." };
  }
  if (Number.isNaN(start.getTime()) || start.getTime() < Date.now()) {
    return { ok: false, error: "That time has passed. Please pick another.", slotTaken: true };
  }

  try {
    const booked = await createBooking({
      startTime: start.toISOString(),
      name,
      email,
      timezone,
      notes: [`Topic: ${topicLabel(input.topic)}`, note].filter(Boolean).join("\n\n"),
    });
    return { ok: true, rescheduleUrl: booked.reschedule_url, cancelUrl: booked.cancel_url };
  } catch (error) {
    console.error("Calendly booking failed", error);
    // Calendly answers 400 when the time is no longer free. Its other 400s are
    // about the event type's setup (location, required questions, payment).
    const taken =
      error instanceof CalendlyError &&
      error.status === 400 &&
      !/location|question|payment/i.test(error.message);
    return {
      ok: false,
      slotTaken: taken,
      error: taken
        ? "That time was just taken or can't be booked. Please pick another."
        : "We couldn't book the call. Please try again, or use the Calendly link below.",
    };
  }
}

export async function sendBookingMessage(input: {
  name: string;
  email: string;
  message: string;
  website?: string;
}): Promise<{ ok: boolean }> {
  if (input.website) return { ok: false };
  const name = clip(input.name, 120);
  const email = clip(input.email, 254);
  const message = clip(input.message, 5000);
  if (!name || !EMAIL.test(email) || !message) return { ok: false };
  const sent = await sendEmail({
    name,
    email,
    message,
    subject: "Message from the website booking dialog",
  });
  return { ok: sent === true };
}
