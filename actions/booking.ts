"use server";

import { sendEmail } from "@/actions";
import { BOOKING_TOPICS } from "@/constants/booking";
import { sendBookingConfirmation, sendCancellation } from "@/lib/booking-emails";
import {
  bookedStarts,
  cancelBookingByToken,
  insertBooking,
  isBookingStoreConfigured,
  rescheduleBookingByToken,
  findBooking,
  SlotTakenError,
  upcomingCount,
} from "@/lib/bookings";
import { CALL_MINUTES, candidateSlots, isBookableSlot } from "@/lib/schedule";

export type SlotsResult =
  | { ok: true; slots: string[]; duration: number }
  | { ok: false; reason: "not_configured" | "error" };

export type BookResult =
  | { ok: true; manageUrl: string }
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

/** Free start times: the schedule's times minus the calls already booked. */
export async function getBookingSlots(): Promise<SlotsResult> {
  if (!isBookingStoreConfigured()) return { ok: false, reason: "not_configured" };
  try {
    const candidates = candidateSlots();
    if (candidates.length === 0) return { ok: true, slots: [], duration: CALL_MINUTES };
    const taken = await bookedStarts(
      new Date(candidates[0]),
      new Date(candidates[candidates.length - 1] + 1)
    );
    const slots = candidates.filter((t) => !taken.has(t)).map((t) => new Date(t).toISOString());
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
    if ((await upcomingCount(email)) >= MAX_UPCOMING_PER_EMAIL) {
      return {
        ok: false,
        error: "You already have calls booked with us. Use the link in your confirmation email to change one.",
      };
    }
    const booking = await insertBooking({
      startAt: new Date(start),
      endAt: new Date(start + CALL_MINUTES * 60_000),
      name,
      email,
      timezone,
      topic,
      note,
    });
    await sendBookingConfirmation(booking);
    return { ok: true, manageUrl: `/booking/${booking.token}` };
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
    const moved = await rescheduleBookingByToken(token, new Date(start), new Date(start + CALL_MINUTES * 60_000));
    if (!moved) return { ok: false, error: "This call can't be changed any more. Please book a new one." };
    await sendBookingConfirmation(moved, before.startAt);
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
    await sendCancellation(booking);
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
