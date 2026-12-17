import { resend } from "@/lib/resend";
import { topicLabel } from "@/constants/booking";
import { CALL_MINUTES, SCHEDULE_TIME_ZONE } from "@/lib/schedule";
import type { Booking } from "@/lib/bookings";
import { isGoogleCalendarConfigured } from "@/lib/google-calendar";

/**
 * Emails for booked calls: a confirmation to the visitor and a notice to us.
 * When Google Calendar is set up (lib/google-calendar.ts), Google sends the
 * calendar invite with the Meet link, so these emails carry no invite file.
 * Without it, each email carries a calendar invite (.ics) that Gmail, Outlook
 * and Apple Calendar can add in one click, and cancelling sends a cancellation.
 */

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.reactify-solutions.com").replace(/\/$/, "");
const FROM = process.env.BOOKING_FROM_EMAIL || "office@reactify-solutions.com";
const NOTIFY = process.env.BOOKING_NOTIFY_EMAIL || "reactify.developer@gmail.com";
/** Also told, with steps, about every call we have to put in the calendar by hand. */
const MANUAL = process.env.BOOKING_MANUAL_EMAIL || "office@reactify-solutions.com";
/** A fixed video room for intro calls, used when Google Calendar isn't set up. Optional. */
const MEETING_URL = process.env.MEETING_URL || "";

/** The call's video link: its own Google Meet, or the fixed room. */
const videoLink = (b: Booking) => b.meetUrl || MEETING_URL;
/** Google sends its own invite for calls in Google Calendar. */
const hasGoogleInvite = (b: Booking) => Boolean(b.googleEventId);

export const manageUrl = (token: string) => `${SITE_URL}/booking/${token}`;

const when = (b: Booking, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(b.startAt);

const short = (b: Booking, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(b.startAt);

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/* ---------- calendar invite ---------- */

const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const icsTime = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
/** Lines longer than 75 bytes continue on the next line after a space (RFC 5545). */
const fold = (line: string) => {
  const out: string[] = [];
  let rest = line;
  while (Buffer.byteLength(rest) > 75) {
    let cut = 75;
    while (Buffer.byteLength(rest.slice(0, cut)) > 75) cut--;
    out.push(rest.slice(0, cut));
    rest = " " + rest.slice(cut);
  }
  out.push(rest);
  return out.join("\r\n");
};

function invite(b: Booking, method: "REQUEST" | "CANCEL") {
  const description = [
    `Intro call with Reactify Solutions about: ${topicLabel(b.topic)}.`,
    videoLink(b) ? `Join: ${videoLink(b)}` : "We send the video link before the call.",
    `Change or cancel: ${manageUrl(b.token)}`,
  ].join("\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Reactify Solutions//Booking//EN",
    "CALSCALE:GREGORIAN",
    `METHOD:${method}`,
    "BEGIN:VEVENT",
    `UID:call-${b.id}@reactify-solutions.com`,
    `SEQUENCE:${b.sequence + (method === "CANCEL" ? 1 : 0)}`,
    `DTSTAMP:${icsTime(new Date())}`,
    `DTSTART:${icsTime(b.startAt)}`,
    `DTEND:${icsTime(b.endAt)}`,
    `SUMMARY:${icsText(`Reactify Solutions × ${b.name}`)}`,
    `DESCRIPTION:${icsText(description)}`,
    `LOCATION:${icsText(videoLink(b) || "Video call")}`,
    `ORGANIZER;CN=Reactify Solutions:mailto:${FROM}`,
    `ATTENDEE;CN=${icsText(b.name)};ROLE=REQ-PARTICIPANT;PARTSTAT=ACCEPTED:mailto:${b.email}`,
    `STATUS:${method === "CANCEL" ? "CANCELLED" : "CONFIRMED"}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

/* ---------- email layout ---------- */

const button = (href: string, text: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#00d4c8;color:#04121a;font-weight:600;text-decoration:none;padding:12px 20px;border-radius:10px">${esc(text)}</a>`;

const row = (label: string, value: string) =>
  `<tr><td style="padding:6px 16px 6px 0;color:#64748b;vertical-align:top;white-space:nowrap">${esc(label)}</td><td style="padding:6px 0;color:#0f172a">${value}</td></tr>`;

const page = (heading: string, body: string) => `<!doctype html>
<html><body style="margin:0;background:#f4f6f9;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.55;color:#334155">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
<div style="background:#ffffff;border-radius:14px;padding:28px 28px 24px;border:1px solid #e2e8f0">
<p style="margin:0 0 6px;font-family:ui-monospace,Menlo,monospace;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#0891b2">Reactify Solutions</p>
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#0f172a">${esc(heading)}</h1>
${body}
</div>
<p style="margin:16px 4px 0;font-size:12px;color:#94a3b8">Reactify Solutions · ${esc(SITE_URL.replace(/^https?:\/\//, ""))}</p>
</div></body></html>`;

const where = (b: Booking) =>
  videoLink(b)
    ? `<a href="${esc(videoLink(b))}" style="color:#0891b2">${esc(videoLink(b).replace(/^https?:\/\//, ""))}</a>`
    : "Video call. We send you the link before the call.";

/** Our own invite file, only for calls that Google Calendar doesn't send an invite for. */
const attachments = (b: Booking, method: "REQUEST" | "CANCEL") =>
  hasGoogleInvite(b) ? undefined : [attachment(b, method)];

const attachment = (b: Booking, method: "REQUEST" | "CANCEL") => ({
  filename: method === "CANCEL" ? "cancelled-call.ics" : "invite.ics",
  // Base64 survives the JSON request body; a Buffer would not.
  content: Buffer.from(invite(b, method)).toString("base64"),
  content_type: `text/calendar; charset=utf-8; method=${method}`,
});

async function send(message: Parameters<typeof resend.emails.send>[0]) {
  const res = await resend.emails.send(message);
  if (res.error) throw new Error(`Resend: ${res.error.message}`);
}

/* ---------- calls to handle by hand ---------- */

/**
 * A call needs us to act by hand when it isn't in Google Calendar (Google
 * isn't connected, or adding it failed), or when updating Google failed now.
 */
const needsManual = (b: Booking, googleFailed: boolean) => googleFailed || !b.googleEventId;

const toUs = (manual: boolean) => (manual ? [...new Set([NOTIFY, MANUAL])] : NOTIFY);

function manualReason(b: Booking, googleFailed: boolean) {
  if (googleFailed) return "Updating Google Calendar failed, so your calendar doesn't match this change yet.";
  if (isGoogleCalendarConfigured()) return "Adding this call to Google Calendar failed, so it isn't in your calendar and has no Meet link.";
  return "Google Calendar isn't connected, so this call isn't in your calendar and has no Meet link.";
}

/** A ready email to the visitor with the video link, for us to finish and send. */
function sendLinkHref(b: Booking) {
  const first = b.name.split(/\s+/)[0];
  const subject = `Video link for our call on ${short(b, b.timezone)}`;
  const body = `Hi ${first},\n\nHere is the link for our call on ${when(b, b.timezone)}:\n\n[paste the link]\n\nTalk soon,\nReactify Solutions`;
  return `mailto:${b.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function manualSteps(b: Booking, kind: "new" | "moved" | "cancelled", googleFailed: boolean) {
  const first = esc(b.name.split(/\s+/)[0]);
  const inGoogle = Boolean(b.googleEventId);
  const steps =
    kind === "cancelled"
      ? [inGoogle ? "Delete the event in Google Calendar. Google tells " + first + "." : "Remove the call from your calendar."]
      : kind === "moved" && inGoogle
        ? [`Move the event in Google Calendar to <b>${esc(when(b, SCHEDULE_TIME_ZONE))}</b>. Google tells ${first} and keeps the Meet link.`]
        : [
            kind === "moved"
              ? `Move the call in your calendar to <b>${esc(when(b, SCHEDULE_TIME_ZONE))}</b>. The attached invite has the new time.`
              : "Put the call in your calendar. The attached invite adds it in one click.",
            ...(MEETING_URL
              ? [`${first} already has the fixed video link in their invite. Nothing more to send.`]
              : [
                  "Create a video link (Google Meet or Zoom).",
                  `Send it to ${first}: <a href="${esc(sendLinkHref(b))}" style="color:#92400e;font-weight:600">write the email</a> (it's ready, just paste the link).`,
                ]),
          ];
  return `<div style="margin:0 0 20px;padding:12px 14px;border-radius:10px;background:#fef3c7;color:#78350f">
<p style="margin:0 0 6px;font-weight:700">Action needed</p>
<p style="margin:0 0 8px">${esc(manualReason(b, googleFailed))}</p>
<ol style="margin:0;padding-left:20px">${steps.map((s) => `<li style="margin:2px 0">${s}</li>`).join("")}</ol>
</div>`;
}

const manualText = (b: Booking, googleFailed: boolean) =>
  `\nACTION NEEDED: ${manualReason(b, googleFailed)} Put it in your calendar by hand${
    MEETING_URL ? "." : ` and email ${b.email} a video link.`
  }\n`;

/* ---------- messages ---------- */

/**
 * Sends the invite for a new call, or for a call that moved (`movedFrom`).
 * `googleFailed`: updating Google Calendar failed just now, so we must fix it by hand.
 */
export async function sendBookingConfirmation(b: Booking, movedFrom?: Date, googleFailed = false) {
  const manual = needsManual(b, googleFailed);
  const first = b.name.split(/\s+/)[0];
  const moved = movedFrom ? { ...b, startAt: movedFrom } : null;
  const visitor = send({
    from: `Reactify Solutions <${FROM}>`,
    to: b.email,
    reply_to: NOTIFY,
    subject: moved
      ? `Your call moved to ${short(b, b.timezone)}`
      : `Your call with Reactify Solutions: ${short(b, b.timezone)}`,
    attachments: attachments(b, "REQUEST"),
    text: [
      `Hi ${first},`,
      "",
      moved
        ? `Your intro call moved from ${when(moved, b.timezone)}.`
        : `Your ${CALL_MINUTES}-minute intro call is booked.`,
      `When: ${when(b, b.timezone)}`,
      `Where: ${videoLink(b) || "Video call. We send you the link before the call."}`,
      `About: ${topicLabel(b.topic)}`,
      "",
      hasGoogleInvite(b)
        ? "Google Calendar sends you the invite separately."
        : "The attached invite adds it to your calendar.",
      `Need another time? Change or cancel here: ${manageUrl(b.token)}`,
      "",
      "Talk soon,",
      "Reactify Solutions",
    ].join("\n"),
    html: page(
      moved ? `Your call has a new time, ${first}.` : `You're booked, ${first}.`,
      `<p style="margin:0 0 16px">${
        moved
          ? `Your call moved from <s>${esc(when(moved, b.timezone))}</s>. ${hasGoogleInvite(b) ? "Your calendar invite updates too." : "The attached invite updates your calendar."}`
          : `Your ${CALL_MINUTES}-minute intro call is in the calendar. You'll talk with the engineers who would build it.`
      }</p>
<table style="border-collapse:collapse;margin:0 0 20px">
${row("When", `<b>${esc(when(b, b.timezone))}</b>`)}
${row("Where", where(b))}
${row("About", esc(topicLabel(b.topic)))}
</table>
<p style="margin:0 0 20px">${
        hasGoogleInvite(b)
          ? "The calendar invite comes from Google Calendar in a separate email."
          : "The attached invite adds the call to your calendar."
      }</p>
<p style="margin:0 0 8px">${button(manageUrl(b.token), "Change or cancel")}</p>
<p style="margin:16px 0 0;color:#64748b;font-size:13px">Questions before the call? Just reply to this email.</p>`
    ),
  });

  const us = send({
    from: `Website bookings <${FROM}>`,
    to: toUs(manual),
    reply_to: b.email,
    subject:
      (manual ? "Action needed: " : "") +
      (moved
        ? `Moved: ${b.name}, now ${short(b, SCHEDULE_TIME_ZONE)}`
        : `New call: ${b.name}, ${short(b, SCHEDULE_TIME_ZONE)}`),
    attachments: attachments(b, "REQUEST"),
    text: [
      moved
        ? `${b.name} <${b.email}> moved their call from ${when(moved, SCHEDULE_TIME_ZONE)}.`
        : `${b.name} <${b.email}> booked an intro call.`,
      `When: ${when(b, SCHEDULE_TIME_ZONE)} (their time: ${when(b, b.timezone)})`,
      `About: ${topicLabel(b.topic)}`,
      b.note ? `\nNote:\n${b.note}` : "",
      manual ? manualText(b, googleFailed) : "",
      `\nCancel: ${manageUrl(b.token)}`,
    ].join("\n"),
    html: page(
      moved ? `${b.name} moved their call` : `New call with ${b.name}`,
      `${manual ? manualSteps(b, moved ? "moved" : "new", googleFailed) : ""}
<table style="border-collapse:collapse;margin:0 0 20px">
${row("When", `<b>${esc(when(b, SCHEDULE_TIME_ZONE))}</b>`)}
${moved ? row("Was", `<s>${esc(when(moved, SCHEDULE_TIME_ZONE))}</s>`) : ""}
${row("Their time", esc(when(b, b.timezone)))}
${row("Name", esc(b.name))}
${row("Email", `<a href="mailto:${esc(b.email)}" style="color:#0891b2">${esc(b.email)}</a>`)}
${row("About", esc(topicLabel(b.topic)))}
${videoLink(b) ? row("Video", where(b)) : ""}
${b.note ? row("Note", esc(b.note).replace(/\n/g, "<br>")) : ""}
</table>
${
        manual && isGoogleCalendarConfigured()
          ? `<p style="margin:0 0 20px;color:#64748b;font-size:13px">To fix it for next time, check the GOOGLE_ settings in Vercel and the server logs.</p>`
          : ""
      }
<p style="margin:0 0 8px">${button(manageUrl(b.token), "View or cancel")}</p>
<p style="margin:16px 0 0;color:#64748b;font-size:13px">Reply to this email to write to ${esc(b.name.split(/\s+/)[0])}.</p>`
    ),
  });

  const results = await Promise.allSettled([visitor, us]);
  for (const r of results) if (r.status === "rejected") console.error("Booking email failed", r.reason);
}

/** `googleFailed`: deleting the Google Calendar event failed, so we must remove it by hand. */
export async function sendCancellation(b: Booking, googleFailed = false) {
  const first = b.name.split(/\s+/)[0];
  const manual = needsManual(b, googleFailed);
  const results = await Promise.allSettled([
    send({
      from: `Reactify Solutions <${FROM}>`,
      to: b.email,
      reply_to: NOTIFY,
      subject: `Cancelled: your call on ${short(b, b.timezone)}`,
      attachments: attachments(b, "CANCEL"),
      text: `Hi ${first},\n\nYour call on ${when(b, b.timezone)} is cancelled.\nPick a new time any time: ${SITE_URL}/#book-a-call\n\nReactify Solutions`,
      html: page(
        "Your call is cancelled",
        `<p style="margin:0 0 20px">Your call on <b>${esc(when(b, b.timezone))}</b> is cancelled.${hasGoogleInvite(b) ? "" : " The attachment removes it from your calendar."}</p>
<p style="margin:0">${button(`${SITE_URL}/#book-a-call`, "Pick a new time")}</p>`
      ),
    }),
    send({
      from: `Website bookings <${FROM}>`,
      to: toUs(manual),
      reply_to: b.email,
      subject: `${manual ? "Action needed: " : ""}Cancelled: ${b.name}, ${short(b, SCHEDULE_TIME_ZONE)}`,
      attachments: attachments(b, "CANCEL"),
      text: `${b.name} <${b.email}> cancelled the call on ${when(b, SCHEDULE_TIME_ZONE)}.${
        manual ? `\nACTION NEEDED: ${manualReason(b, googleFailed)} Remove the call from your calendar by hand.` : ""
      }`,
      html: page(
        `${b.name} cancelled`,
        `${manual ? manualSteps(b, "cancelled", googleFailed) : ""}<p style="margin:0">The call on <b>${esc(when(b, SCHEDULE_TIME_ZONE))}</b> is cancelled. That time is free again.</p>`
      ),
    }),
  ]);
  for (const r of results) if (r.status === "rejected") console.error("Cancellation email failed", r.reason);
}
