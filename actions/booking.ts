"use server";

import { sendEmail } from "@/actions";
import { BOOKING_TOPICS, topicLabel } from "@/constants/booking";
import { manageUrl, sendBookingConfirmation, sendCancellation } from "@/lib/booking-emails";
import {
  bookedStarts,
  cancelBookingByToken,
  insertBooking,
  isBookingStoreConfigured,
  rescheduleBookingByToken,
  findBooking,
  setGoogleEvent,
  SlotTakenError,
  upcomingCount,
  type Booking,
} from "@/lib/bookings";
import {
  busyPeriods,
  cancelCallEvent,
  createCallEvent,
  isGoogleCalendarConfigured,
  moveCallEvent,
  overlapsBusy,
} from "@/lib/google-calendar";
import { CALL_MINUTES, candidateSlots, isBookableSlot } from "@/lib/schedule";

export type SlotsResult =
  | { ok: true; slots: string[]; duration: number }
  | { ok: false; reason: "not_configured" | "error" };

export type BookResult =
  | { ok: true; manageUrl: string; meetUrl?: string }
  | { ok: false; error: string; slotTaken?: boolean };

/** Upcoming calls one email address can hold at once. */
const MAX_UPCOMING_PER_EMAIL = 2;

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

const CALL_MS = CALL_MINUTES * 60_000;

/**
 * Busy periods from our Google Calendar, or none when it isn't set up. If
 * Google can't be reached, booking still works on our own schedule.
 */
async function googleBusy(from: number, to: number): Promise<[number, number][]> {
  if (!isGoogleCalendarConfigured()) return [];
  try {
    return await busyPeriods(new Date(from), new Date(to));
  } catch (error) {
    console.error("Google Calendar free/busy failed", error);
    return [];
  }
}

/** Puts a new call in Google Calendar with a Meet link. Without Google, returns the booking as it is. */
async function addToGoogleCalendar(booking: Booking): Promise<Booking> {
  if (!isGoogleCalendarConfigured()) return booking;
  try {
    const { eventId, meetUrl } = await createCallEvent({
      requestId: `call-${booking.id}-${booking.token.slice(0, 8)}`,
      start: booking.startAt,
      end: booking.endAt,
      summary: `Reactify Solutions × ${booking.name}`,
      description: [
        `Intro call about: ${topicLabel(booking.topic)}`,
        booking.note ? `\n${booking.note}` : "",
        `\nChange or cancel: ${manageUrl(booking.token)}`,
      ].join("\n"),
      guest: { name: booking.name, email: booking.email },
    });
    return (await setGoogleEvent(booking.token, eventId, meetUrl)) ?? booking;
  } catch (error) {
    // The call is booked either way; our own emails carry the invite instead.
    console.error("Google Calendar event failed", error);
    return booking;
  }
}

/** Free start times: the schedule's times minus booked calls and busy time in Google Calendar. */
export async function getBookingSlots(): Promise<SlotsResult> {
  if (!isBookingStoreConfigured()) return { ok: false, reason: "not_configured" };
  try {
    const candidates = candidateSlots();
    if (candidates.length === 0) return { ok: true, slots: [], duration: CALL_MINUTES };
    const first = candidates[0];
    const last = candidates[candidates.length - 1];
    const [taken, busy] = await Promise.all([
      bookedStarts(new Date(first), new Date(last + 1)),
      googleBusy(first, last + CALL_MS),
    ]);
    const slots = candidates
      .filter((t) => !taken.has(t) && !overlapsBusy(t, t + CALL_MS, busy))
      .map((t) => new Date(t).toISOString());
    return { ok: true, slots, duration: CALL_MINUTES };
  } catch (error) {
    console.error("Loading free times failed", error);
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
  if (!isBookingStoreConfigured()) {
    return { ok: false, error: "Online booking is not available right now." };
  }

  const name = clip(input.name, 120);
  const email = clip(input.email, 254);
  const note = clip(input.note, 2000);
  const timezone = isTimeZone(input.timezone) ? input.timezone : "Europe/Belgrade";
  const topic = BOOKING_TOPICS.some((t) => t.id === input.topic) ? input.topic : "unsure";
  const start = Date.parse(input.startTime);
  if (!name || !EMAIL.test(email)) {
    return { ok: false, error: "Please enter your name and a valid email." };
  }
  if (Number.isNaN(start) || !isBookableSlot(start)) {
    return { ok: false, error: "That time can't be booked any more. Please pick another.", slotTaken: true };
  }

  try {
    if (overlapsBusy(start, start + CALL_MS, await googleBusy(start, start + CALL_MS))) {
      return { ok: false, error: "Someone just booked that time. Please pick another.", slotTaken: true };
    }
    if ((await upcomingCount(email)) >= MAX_UPCOMING_PER_EMAIL) {
      return {
        ok: false,
        error: "You already have calls booked with us. Use the link in your confirmation email to change one.",
      };
    }
    const reserved = await insertBooking({
      startAt: new Date(start),
      endAt: new Date(start + CALL_MS),
      name,
      email,
      timezone,
      topic,
      note,
    });
    const booking = await addToGoogleCalendar(reserved);
    await sendBookingConfirmation(booking);
    return { ok: true, manageUrl: `/booking/${booking.token}`, meetUrl: booking.meetUrl ?? undefined };
  } catch (error) {
    if (error instanceof SlotTakenError) {
      return { ok: false, error: "Someone just booked that time. Please pick another.", slotTaken: true };
    }
    console.error("Booking failed", error);
    return { ok: false, error: "We couldn't book the call. Please try again, or send us a message." };
  }
}

/** Moves a booked call to another free time. The same calendar event updates. */
export async function rescheduleCall(input: { token: string; startTime: string }): Promise<BookResult> {
  const token = clip(input.token, 64);
  const start = Date.parse(input.startTime);
  if (Number.isNaN(start) || !isBookableSlot(start)) {
    return { ok: false, error: "That time can't be booked any more. Please pick another.", slotTaken: true };
  }
  try {
    const before = await findBooking(token);
    if (!before || before.status !== "confirmed") {
      return { ok: false, error: "This call can't be changed any more. Please book a new one." };
    }
    if (before.startAt.getTime() === start) return { ok: true, manageUrl: `/booking/${token}` };
    if (overlapsBusy(start, start + CALL_MS, await googleBusy(start, start + CALL_MS))) {
      return { ok: false, error: "Someone just booked that time. Please pick another.", slotTaken: true };
    }
    const moved = await rescheduleBookingByToken(token, new Date(start), new Date(start + CALL_MS));
    if (!moved) return { ok: false, error: "This call can't be changed any more. Please book a new one." };
    let googleFailed = false;
    if (moved.googleEventId) {
      await moveCallEvent(moved.googleEventId, moved.startAt, moved.endAt).catch((error) => {
        console.error("Google Calendar move failed", error);
        googleFailed = true;
      });
    }
    await sendBookingConfirmation(moved, before.startAt, googleFailed);
    return { ok: true, manageUrl: `/booking/${token}` };
  } catch (error) {
    if (error instanceof SlotTakenError) {
      return { ok: false, error: "Someone just booked that time. Please pick another.", slotTaken: true };
    }
    console.error("Rescheduling failed", error);
    return { ok: false, error: "We couldn't move the call. Please try again." };
  }
}

export async function cancelCall(token: string): Promise<{ ok: boolean }> {
  try {
    const booking = await cancelBookingByToken(clip(token, 64));
    if (!booking) return { ok: false };
    let googleFailed = false;
    if (booking.googleEventId) {
      await cancelCallEvent(booking.googleEventId).catch((error) => {
        console.error("Google Calendar cancel failed", error);
        googleFailed = true;
      });
    }
    await sendCancellation(booking, googleFailed);
    return { ok: true };
  } catch (error) {
    console.error("Cancelling failed", error);
    return { ok: false };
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
