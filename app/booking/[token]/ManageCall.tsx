"use client";

import { useEffect, useState } from "react";
import { FiCalendar, FiCheck, FiX } from "react-icons/fi";
import { ImSpinner9 } from "react-icons/im";
import { cancelCall } from "@/actions/booking";
import { BookButton } from "@/components/Booking/BookingProvider";

const btn =
  "inline-flex min-h-[2.75rem] items-center justify-center gap-2 rounded-xl bg-primaryColor px-6 py-2.5 text-base font-semibold text-accentContrast shadow-glowSoft transition-all duration-300 hover:bg-primaryDark hover:shadow-glow disabled:cursor-wait disabled:opacity-70";
const ghost =
  "inline-flex min-h-[2.75rem] items-center justify-center gap-2 rounded-xl border border-darkBorderStrong px-5 py-2.5 text-base font-semibold text-white transition-colors hover:border-[rgb(var(--color-error)/0.6)] hover:text-[rgb(var(--color-error))] disabled:cursor-wait disabled:opacity-70";

export default function ManageCall(props: {
  token: string;
  startAt: string;
  minutes: number;
  name: string;
  email: string;
  topic: string;
  meetUrl: string;
  cancelled: boolean;
  past: boolean;
}) {
  const [state, setState] = useState<"idle" | "confirm" | "busy" | "cancelled" | "error">(
    props.cancelled ? "cancelled" : "idle"
  );
  // Format in the visitor's own time zone, after the page loads in their browser.
  const [when, setWhen] = useState("");
  useEffect(() => {
    const start = new Date(props.startAt);
    setWhen(
      new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      }).format(start)
    );
  }, [props.startAt]);

  const cancel = async () => {
    setState("busy");
    const res = await cancelCall(props.token).catch(() => null);
    setState(res?.ok ? "cancelled" : "error");
  };

  const first = props.name.split(/\s+/)[0];
  const cancelled = state === "cancelled";

  return (
    <div className="mx-auto max-w-[38.75rem] rounded-[1.25rem] border border-darkBorderStrong bg-darkSurface p-6 md:p-9">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-textFaint">your intro call</p>
      <h1 className="mt-2 font-display text-[1.75rem] font-semibold leading-tight text-white">
        {cancelled ? "This call is cancelled." : props.past ? "This call has taken place." : `See you soon, ${first}.`}
      </h1>

      <div
        className={`mt-5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 rounded-xl border px-3.5 py-3 font-semibold ${
          cancelled ? "border-darkBorder text-textColor line-through" : "border-primaryColor/30 bg-primaryColor/5 text-white"
        }`}
      >
        <FiCalendar aria-hidden className={cancelled ? "" : "text-primaryColor"} />
        <span className="min-h-[1.5em]">{when}</span>
        <span className="font-normal text-textSecondary">{props.minutes} min · video call</span>
      </div>

      <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-1.5 text-[0.9375rem]">
        <dt className="text-textColor">About</dt>
        <dd className="text-textSecondary">{props.topic}</dd>
        {props.meetUrl && !cancelled && !props.past && (
          <>
            <dt className="text-textColor">Join</dt>
            <dd className="truncate">
              <a href={props.meetUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primaryColor underline-offset-4 hover:underline">
                {props.meetUrl.replace(/^https?:\/\//, "")}
              </a>
            </dd>
          </>
        )}
        <dt className="text-textColor">Invite sent to</dt>
        <dd className="truncate text-textSecondary">{props.email}</dd>
      </dl>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        {cancelled ? (
          <>
            <p className="flex w-full items-center gap-2 text-[0.9375rem] text-textSecondary">
              <FiCheck aria-hidden className="text-accentGreen" /> The time is free again. We let our team know.
            </p>
            <BookButton className={btn}>
              <FiCalendar aria-hidden /> Pick a new time
            </BookButton>
          </>
        ) : props.past ? (
          <BookButton className={btn}>
            <FiCalendar aria-hidden /> Book another call
          </BookButton>
        ) : state === "confirm" || state === "busy" ? (
          <>
            <p className="w-full text-[0.9375rem] text-textSecondary">Cancel this call? We email you and our team.</p>
            <button type="button" className={ghost} onClick={cancel} disabled={state === "busy"}>
              {state === "busy" ? <ImSpinner9 className="h-4 w-4 animate-spin" aria-hidden /> : <FiX aria-hidden />}
              {state === "busy" ? "Cancelling…" : "Yes, cancel it"}
            </button>
            <button type="button" className="min-h-[2.75rem] px-3 text-sm font-semibold text-primaryColor hover:underline" onClick={() => setState("idle")} disabled={state === "busy"}>
              Keep the call
            </button>
          </>
        ) : (
          <>
            <BookButton className={btn} reschedule={props.token}>
              <FiCalendar aria-hidden /> Move to another time
            </BookButton>
            <button type="button" className={ghost} onClick={() => setState("confirm")}>
              <FiX aria-hidden /> Cancel the call
            </button>
            {state === "error" && (
              <p role="alert" className="w-full text-sm text-[rgb(var(--color-error))]">
                We couldn't cancel the call. Please try again, or reply to your confirmation email.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
