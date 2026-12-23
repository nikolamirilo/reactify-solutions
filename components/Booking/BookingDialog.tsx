"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FiCalendar, FiCheck, FiClock, FiMail, FiRefreshCw, FiVideo, FiX } from "react-icons/fi";
import { ImSpinner9 } from "react-icons/im";
import { bookCall, getBookingSlots, rescheduleCall, sendBookingMessage } from "@/actions/booking";
import { BOOKING_TOPICS, BookingTopic } from "@/constants/booking";

export type BookingRequest = {
  mode: "book" | "msg";
  topic?: BookingTopic;
  /** The token of a booked call to move to another time. */
  reschedule?: string;
  /** When the request was made, so the same options can open the dialog twice. */
  at: number;
};

type Step = "pick" | "details" | "done";
type Slots =
  | { status: "idle" | "loading" }
  | { status: "ready"; times: number[]; duration: number; at: number }
  | { status: "error" | "empty" };

/** Free times older than this are fetched again when the dialog opens. */
const SLOTS_STALE_MS = 2 * 60_000;
const DEFAULT_DURATION = 30;

const pad = (n: number) => String(n).padStart(2, "0");
/** A local calendar day, e.g. "2026-12-18". */
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const monthOf = (key: string) => key.slice(0, 7);
const dateOf = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d || 1);
};

const fmt = {
  day: new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short" }),
  long: new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }),
  time: new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }),
  month: new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }),
  narrow: new Intl.DateTimeFormat(undefined, { weekday: "narrow" }),
};
/** Monday first. 2024-01-01 was a Monday. */
const WEEKDAYS = Array.from({ length: 7 }, (_, i) => fmt.narrow.format(new Date(2024, 0, 1 + i)));

const btn =
  "inline-flex min-h-[2.75rem] items-center justify-center gap-2 rounded-xl bg-primaryColor px-6 py-2.5 text-base font-semibold text-accentContrast shadow-glowSoft transition-all duration-300 hover:bg-primaryDark hover:shadow-glow disabled:cursor-wait disabled:opacity-70";
const link = "font-semibold text-primaryColor underline-offset-4 hover:underline";
const label = "mb-1.5 block text-sm font-medium text-textSecondary";
const input =
  "min-h-[2.875rem] w-full rounded-[0.625rem] border border-darkBorderStrong bg-dark px-3 py-2.5 text-base text-white outline-none focus:border-transparent focus:outline-2 focus:outline-primaryColor/70";
const stepLabel = "mb-1.5 mr-14 font-mono text-xs text-textColor";
const title = "mb-4 mr-14 font-display text-xl font-semibold text-white";

export default function BookingDialog({ request }: { request: BookingRequest | null }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"book" | "msg">("book");
  const [step, setStep] = useState<Step>("pick");
  const [slots, setSlots] = useState<Slots>({ status: "idle" });
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState<number | null>(null);
  const [topic, setTopic] = useState<BookingTopic>("unsure");
  const [form, setForm] = useState({ name: "", email: "", note: "", message: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [manageUrl, setManageUrl] = useState("");
  const [meetUrl, setMeetUrl] = useState("");
  const [moving, setMoving] = useState("");
  const router = useRouter();
  const [timeZone, setTimeZone] = useState("");

  useEffect(() => setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone || ""), []);

  const byDay = useMemo(() => {
    const map = new Map<string, number[]>();
    if (slots.status !== "ready") return map;
    for (const t of slots.times) {
      const key = dayKey(new Date(t));
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    }
    return map;
  }, [slots]);
  const days = useMemo(() => [...byDay.keys()].sort(), [byDay]);
  const months = useMemo(() => [...new Set(days.map(monthOf))], [days]);
  const duration = slots.status === "ready" ? slots.duration : DEFAULT_DURATION;

  const loadSlots = useCallback(async () => {
    setSlots({ status: "loading" });
    const res = await getBookingSlots().catch(() => null);
    if (!res || (!res.ok && res.reason === "error")) {
      setSlots({ status: "error" });
      return;
    }
    // Not set up (no database), or every time is taken: offer a message instead.
    if (!res.ok || res.slots.length === 0) {
      setSlots({ status: "empty" });
      return;
    }
    const times = res.slots.map((s) => Date.parse(s)).filter((t) => !Number.isNaN(t));
    setSlots({ status: "ready", times, duration: res.duration || DEFAULT_DURATION, at: Date.now() });
  }, []);

  // The chosen day and month, or the first free ones when a fresh list of
  // times no longer has the chosen day.
  const activeDay = byDay.has(day) ? day : days[0] ?? "";
  const activeMonth = months.includes(month) && monthOf(activeDay) === month ? month : monthOf(activeDay);

  const reset = () => {
    setStep("pick");
    setSlot(null);
    setError("");
    setManageUrl("");
    setMeetUrl("");
    setForm((f) => ({ ...f, note: "", message: "" }));
  };

  // Open on every request from a button.
  useEffect(() => {
    if (!request) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (step === "done") reset();
    setMode(request.mode);
    if ((request.reschedule ?? "") !== moving) {
      setMoving(request.reschedule ?? "");
      setStep("pick");
      setSlot(null);
    }
    if (request.topic) setTopic(request.topic);
    setError("");
    const stale = slots.status !== "ready" || Date.now() - slots.at > SLOTS_STALE_MS;
    if (request.mode === "book" && slots.status !== "loading" && stale) loadSlots();
    if (!dialog.open) dialog.showModal();
    setIsOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  // Keep the page behind the dialog from scrolling.
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [isOpen]);

  // Move focus to the start of each new view, for keyboard and screen reader users.
  useEffect(() => {
    if (!isOpen) return;
    const target = mainRef.current?.querySelector<HTMLElement>("[data-autofocus]");
    target?.focus();
  }, [isOpen, mode, step, slots.status]);

  const close = () => dialogRef.current?.close();
  const onClose = () => {
    setIsOpen(false);
    if (step === "done") reset();
  };

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submitBooking = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity() || slot === null) return;
    setBusy(true);
    setError("");
    const res = await bookCall({
      startTime: new Date(slot).toISOString(),
      name: form.name,
      email: form.email,
      timezone: timeZone,
      topic,
      note: form.note,
      website: form.website,
    }).catch(() => null);
    setBusy(false);
    if (!res) {
      setError("We couldn't book the call. Please try again, or send us a message.");
      return;
    }
    if (!res.ok) {
      setError(res.error);
      if (res.slotTaken) {
        setStep("pick");
        loadSlots();
      }
      return;
    }
    setManageUrl(res.manageUrl);
    setMeetUrl(res.meetUrl ?? "");
    setSlots({ status: "idle" }); // the list changed: fetch it again next time
    setStep("done");
  };

  const submitMove = async () => {
    if (slot === null) return;
    setBusy(true);
    setError("");
    const res = await rescheduleCall({ token: moving, startTime: new Date(slot).toISOString() }).catch(() => null);
    setBusy(false);
    if (!res || !res.ok) {
      setError(res && !res.ok ? res.error : "We couldn't move the call. Please try again.");
      if (res && !res.ok && res.slotTaken) {
        setStep("pick");
        loadSlots();
      }
      return;
    }
    setSlots({ status: "idle" });
    setStep("done");
    router.refresh();
  };

  const submitMessage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    setBusy(true);
    setError("");
    const res = await sendBookingMessage({
      name: form.name,
      email: form.email,
      message: form.message,
      website: form.website,
    }).catch(() => null);
    setBusy(false);
    if (!res?.ok) {
      setError("We couldn't send your message. Please try again, or use the contact page.");
      return;
    }
    setStep("done");
  };

  const firstName = form.name.trim().split(/\s+/)[0];
  const about = BOOKING_TOPICS.find((t) => t.id === topic)?.about ?? "what you are building";
  const honeypot = (
    <div aria-hidden="true" className="absolute -left-[624.9375rem] h-px w-px overflow-hidden">
      <label htmlFor="bk-website">Website</label>
      <input id="bk-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
    </div>
  );
  const errorBox = error ? (
    <p role="alert" className="rounded-lg border border-[rgb(var(--color-error)/0.4)] bg-[rgb(var(--color-error)/0.08)] px-3 py-2 text-sm text-white">
      {error}
    </p>
  ) : null;
  const switchToMessage = (
    <button
      type="button"
      className={link}
      onClick={() => {
        setMode("msg");
        setStep("pick");
        setError("");
      }}
    >
      Send a message
    </button>
  );

  /* ---------- views ---------- */

  const calendar = () => {
    if (slots.status === "idle" || slots.status === "loading") {
      return (
        <div className="flex min-h-[20rem] flex-col items-center justify-center gap-3 text-textColor" role="status">
          <ImSpinner9 className="h-6 w-6 animate-spin text-primaryColor" aria-hidden />
          Loading free times…
        </div>
      );
    }
    if (slots.status === "error" || slots.status === "empty") {
      const failed = slots.status === "error";
      return (
        <div className="flex flex-col items-start gap-4">
          <p className={stepLabel}>Pick a time</p>
          <h3 className={title} tabIndex={-1} data-autofocus>
            {failed ? "We couldn't load the calendar" : "Let’s find a time by email"}
          </h3>
          {errorBox}
          <p className="max-w-md text-base leading-relaxed">
            {failed
              ? "Please try again in a moment. Or send us a message and we'll reply with a time that works."
              : "There are no free times to pick online right now. Send us a message and we'll reply with a time that works."}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            {failed && (
              <button type="button" className={btn} onClick={loadSlots}>
                <FiRefreshCw aria-hidden /> Try again
              </button>
            )}
            <span className="text-sm text-textColor">{switchToMessage}</span>
          </div>
        </div>
      );
    }
    const first = dateOf(`${activeMonth}-01`);
    const lead = (first.getDay() + 6) % 7;
    const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const todayKey = dayKey(new Date());
    const monthIndex = months.indexOf(activeMonth);
    const goMonth = (delta: number) => {
      const next = months[monthIndex + delta];
      if (!next) return;
      setMonth(next);
      setDay(days.find((d) => monthOf(d) === next) ?? activeDay);
    };
    const times = byDay.get(activeDay) ?? [];

    return (
      <>
        <p className={stepLabel}>{moving ? "Move your call" : "Step 1 of 2"}</p>
        <h3 className={title}>{moving ? "Pick a new day and time" : "Pick a day and a time"}</h3>
        {errorBox && <div className="mb-4">{errorBox}</div>}
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_180px] sm:gap-6">
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <b className="font-display text-[1.0625rem] font-semibold text-white" aria-live="polite">
                {fmt.month.format(first)}
              </b>
              <div className="flex gap-1.5">
                {[-1, 1].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    aria-label={delta < 0 ? "Previous month" : "Next month"}
                    disabled={!months[monthIndex + delta]}
                    onClick={() => goMonth(delta)}
                    className="h-10 w-11 rounded-[0.625rem] border border-darkBorderStrong text-textSecondary transition-colors hover:text-white disabled:cursor-default disabled:opacity-35"
                  >
                    {delta < 0 ? "‹" : "›"}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {WEEKDAYS.map((w, i) => (
                <span key={i} aria-hidden className="grid h-[1.375rem] place-items-center font-mono text-[0.6875rem] text-textFaint">
                  {w}
                </span>
              ))}
              {Array.from({ length: lead }, (_, i) => (
                <span key={`lead-${i}`} />
              ))}
              {Array.from({ length: count }, (_, i) => {
                const date = new Date(first.getFullYear(), first.getMonth(), i + 1);
                const key = dayKey(date);
                const free = byDay.get(key);
                const today = key === todayKey ? "underline underline-offset-4" : "";
                if (!free) {
                  return (
                    <span key={key} aria-hidden className={`grid h-11 place-items-center rounded-[0.625rem] font-mono text-sm text-textDim ${today}`}>
                      {i + 1}
                    </span>
                  );
                }
                const on = key === activeDay;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${fmt.long.format(date)}, ${free.length} ${free.length === 1 ? "time" : "times"} free`}
                    data-autofocus={on ? "" : undefined}
                    onClick={() => {
                      setDay(key);
                      setMonth(monthOf(key));
                    }}
                    className={`grid h-11 place-items-center rounded-[0.625rem] font-mono text-sm font-semibold transition-colors ${today} ${
                      on
                        ? "bg-primaryColor text-accentContrast shadow-[0_4px_18px_rgba(0,212,200,0.3)]"
                        : "bg-primaryColor/10 text-primaryColor hover:bg-primaryColor/20"
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <p className="mt-3.5 flex flex-wrap items-center gap-2 text-[0.8125rem] text-textColor">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accentGreen shadow-[0_0_8px_rgba(74,222,128,0.85)]" />
              Times shown in your time zone{timeZone ? `: ${timeZone.replace(/_/g, " ")}` : ""}
            </p>
          </div>
          <div>
            <h4 className="mb-2.5 text-sm font-semibold leading-10 text-white">{fmt.day.format(dateOf(activeDay))}</h4>
            <div
              role="group"
              aria-label="Free times"
              className="grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-2 sm:max-h-[20.625rem] sm:grid-cols-1 sm:overflow-auto sm:pr-0.5"
            >
              {times.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setSlot(t);
                    setError("");
                    setStep("details");
                  }}
                  className="h-11 rounded-[0.625rem] border border-primaryColor/45 font-mono text-sm font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-accentContrast"
                >
                  {fmt.time.format(t)}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5 text-sm text-textColor">
          <span>Rather write first? {switchToMessage}</span>
        </div>
      </>
    );
  };

  const confirmMove = () => (
    <>
      <p className={stepLabel}>Move your call</p>
      <h3 className={title}>Move the call to this time?</h3>
      <div className="mb-4 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 rounded-xl border border-primaryColor/30 bg-primaryColor/5 px-3.5 py-3 font-semibold text-white">
        <FiCalendar aria-hidden className="text-primaryColor" />
        {slot !== null && `${fmt.long.format(slot)}, ${fmt.time.format(slot)}`}
        <span className="font-normal text-textSecondary">{duration} min · video call</span>
        <button type="button" className={`${link} text-sm`} onClick={() => setStep("pick")}>
          Change
        </button>
      </div>
      {errorBox && <div className="mb-4 max-w-[35rem]">{errorBox}</div>}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <button type="button" className={btn} disabled={busy} onClick={submitMove} data-autofocus>
          {busy && <ImSpinner9 className="h-4 w-4 animate-spin" aria-hidden />}
          {busy ? "Moving…" : "Move the call"}
        </button>
        <span className="text-[0.8125rem] text-textColor">We send you an updated invite.</span>
      </div>
    </>
  );

  const details = () => (
    <>
      <p className={stepLabel}>Step 2 of 2</p>
      <h3 className={title}>Your details</h3>
      <div className="mb-4 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 rounded-xl border border-primaryColor/30 bg-primaryColor/5 px-3.5 py-3 font-semibold text-white">
        <FiCalendar aria-hidden className="text-primaryColor" />
        {slot !== null && `${fmt.long.format(slot)}, ${fmt.time.format(slot)}`}
        <span className="font-normal text-textSecondary">{duration} min · video call</span>
        <button type="button" className={`${link} text-sm`} onClick={() => setStep("pick")}>
          Change
        </button>
      </div>
      <form onSubmit={submitBooking} className="relative grid max-w-[35rem] gap-3.5">
        {honeypot}
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="bk-name" className={label}>Your name</label>
            <input id="bk-name" className={input} autoComplete="name" required maxLength={120} value={form.name} onChange={set("name")} data-autofocus />
          </div>
          <div>
            <label htmlFor="bk-email" className={label}>Work email</label>
            <input id="bk-email" type="email" className={input} autoComplete="email" required maxLength={254} value={form.email} onChange={set("email")} />
          </div>
        </div>
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className={label}>What is it about?</legend>
          <div className="flex flex-wrap gap-2">
            {BOOKING_TOPICS.map((t) => (
              <label key={t.id} className="relative">
                <input
                  type="radio"
                  name="topic"
                  value={t.id}
                  checked={topic === t.id}
                  onChange={() => setTopic(t.id)}
                  className="peer absolute h-px w-px opacity-0"
                />
                <span className="inline-flex min-h-[2.5rem] cursor-pointer items-center rounded-full border border-darkBorderStrong px-3.5 text-sm text-textSecondary transition-colors peer-checked:border-primaryColor/60 peer-checked:bg-primaryColor/10 peer-checked:text-primaryColor peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primaryColor">
                  {t.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="bk-note" className={label}>
            Anything we should read before the call? <span className="font-normal text-textDim">(optional)</span>
          </label>
          <textarea id="bk-note" rows={3} maxLength={2000} className={`${input} min-h-[5.75rem] resize-y leading-normal`} value={form.note} onChange={set("note")} />
        </div>
        {errorBox}
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-3">
          <button type="submit" className={btn} disabled={busy}>
            {busy && <ImSpinner9 className="h-4 w-4 animate-spin" aria-hidden />}
            {busy ? "Booking…" : "Confirm the call"}
          </button>
          <span className="text-[0.8125rem] text-textColor">The invite comes to your inbox right away.</span>
        </div>
      </form>
    </>
  );

  const booked = () => (
    <div className="grid max-w-[32.5rem] justify-items-start gap-3.5 pt-2">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primaryColor to-accentGreen text-accentContrast">
        <FiCheck className="h-7 w-7" strokeWidth={3} aria-hidden />
      </span>
      <h3 className="font-display text-[1.625rem] font-semibold leading-tight text-white" tabIndex={-1} data-autofocus>
        {moving ? "Your call has a new time." : `You’re booked${firstName ? `, ${firstName}` : ""}.`}
      </h3>
      {slot !== null && (
        <p className="text-lg font-semibold text-white">
          {fmt.long.format(slot)}, {fmt.time.format(slot)} · {duration} min
        </p>
      )}
      <p className="text-base leading-relaxed">
        {moving ? (
          "The updated invite is on its way to your inbox, and the old time is free again."
        ) : (
          <>
            The invite is on its way to <b className="text-white">{form.email}</b>. You’ll talk with the engineers who would build it, about {about}.
          </>
        )}
      </p>
      {meetUrl && !moving && (
        <p className="flex flex-wrap items-center gap-2 text-base">
          <FiVideo aria-hidden className="text-primaryColor" />
          <a href={meetUrl} target="_blank" rel="noopener noreferrer" className={link}>
            {meetUrl.replace(/^https?:\/\//, "")}
          </a>
        </p>
      )}
      {manageUrl && !moving && (
        <p className="text-sm text-textColor">
          Need another time?{" "}
          <Link href={manageUrl} className={link} onClick={close}>
            Change or cancel
          </Link>
        </p>
      )}
      <button type="button" className={btn} onClick={close}>
        Done
      </button>
    </div>
  );

  const message = () => (
    <>
      <h3 className={title}>Send a message</h3>
      <form onSubmit={submitMessage} className="relative grid max-w-[35rem] gap-3.5">
        {honeypot}
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="bk-mname" className={label}>Your name</label>
            <input id="bk-mname" className={input} autoComplete="name" required maxLength={120} value={form.name} onChange={set("name")} data-autofocus />
          </div>
          <div>
            <label htmlFor="bk-memail" className={label}>Work email</label>
            <input id="bk-memail" type="email" className={input} autoComplete="email" required maxLength={254} value={form.email} onChange={set("email")} />
          </div>
        </div>
        <div>
          <label htmlFor="bk-msg" className={label}>What are you building?</label>
          <textarea id="bk-msg" rows={5} required maxLength={5000} className={`${input} min-h-[7.5rem] resize-y leading-normal`} value={form.message} onChange={set("message")} />
        </div>
        {errorBox}
        {error && (
          <p className="text-sm text-textColor">
            Or reach us on the <Link href="/contact" className={link} onClick={close}>contact page</Link>.
          </p>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-3">
          <button type="submit" className={btn} disabled={busy}>
            {busy && <ImSpinner9 className="h-4 w-4 animate-spin" aria-hidden />}
            {busy ? "Sending…" : "Send the message"}
          </button>
          <span className="text-sm text-textColor">
            Prefer to talk?{" "}
            <button
              type="button"
              className={link}
              onClick={() => {
                setMode("book");
                setStep("pick");
                setError("");
                if (slots.status !== "ready" && slots.status !== "loading") loadSlots();
              }}
            >
              Pick a time
            </button>
          </span>
        </div>
      </form>
    </>
  );

  const sent = () => (
    <div className="grid max-w-[32.5rem] justify-items-start gap-3.5 pt-2">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primaryColor to-accentGreen text-accentContrast">
        <FiCheck className="h-7 w-7" strokeWidth={3} aria-hidden />
      </span>
      <h3 className="font-display text-[1.625rem] font-semibold leading-tight text-white" tabIndex={-1} data-autofocus>
        Thanks{firstName ? `, ${firstName}` : ""}. We reply within a day.
      </h3>
      <p className="text-base leading-relaxed">
        A partner reads your message and answers at <b className="text-white">{form.email}</b>, usually with a time for a call.
      </p>
      <button type="button" className={btn} onClick={close}>
        Done
      </button>
    </div>
  );

  const view =
    mode === "msg"
      ? step === "done" ? sent() : message()
      : step === "done" ? booked() : step === "details" ? (moving ? confirmMove() : details()) : calendar();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="bk-heading"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
      className="m-0 h-dvh max-h-dvh w-screen max-w-[100vw] overflow-hidden border-0 bg-darkSurface p-0 text-textSecondary shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9),0_0_80px_rgba(0,212,200,0.06)] backdrop:bg-[rgba(4,7,14,0.72)] backdrop:backdrop-blur-sm open:flex open:flex-col md:m-auto md:h-fit md:max-h-[calc(100dvh-32px)] md:w-[min(980px,calc(100vw-32px))] md:rounded-[1.25rem] md:border md:border-darkBorderStrong"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={close}
        className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-xl border border-darkBorderStrong bg-dark/70 text-textSecondary transition-colors hover:text-white"
      >
        <FiX className="h-4 w-4" aria-hidden />
      </button>
      <div className="grid min-h-0 flex-1 overflow-auto md:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="flex flex-col gap-3 border-b border-darkBorder bg-gradient-to-b from-darkElevated/60 to-transparent px-4 pb-4 pt-5 md:gap-[1.125rem] md:border-b-0 md:border-r md:px-[1.625rem] md:pb-6 md:pt-7">
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-primaryColor">{mode === "msg" ? "Prefer to write" : "Free intro call"}</p>
          <h2 id="bk-heading" className="mr-12 font-display text-[1.375rem] font-semibold leading-tight text-white md:mr-0 md:text-[1.625rem]">
            {mode === "msg" ? "Tell us what you’re building" : `Book a ${duration}-minute call`}
          </h2>
          <ul className="grid gap-2 text-[0.9062rem]">
            {mode === "msg" ? (
              <>
                <li className="flex items-center gap-2.5">
                  <FiClock aria-hidden className="shrink-0 text-primaryColor" /> We reply within a day
                </li>
                <li className="flex items-center gap-2.5">
                  <FiMail aria-hidden className="shrink-0 text-primaryColor" /> Read by a partner, not a sales team
                </li>
              </>
            ) : (
              <>
                <li className="flex items-center gap-2.5">
                  <FiClock aria-hidden className="shrink-0 text-primaryColor" /> {duration} minutes
                </li>
                <li className="flex items-center gap-2.5">
                  <FiVideo aria-hidden className="shrink-0 text-primaryColor" /> Video call, link in the invite
                </li>
              </>
            )}
          </ul>
          <div className={mode === "msg" ? "hidden" : "hidden md:block"}>
            <h3 className="mb-3 mt-1 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.2em] text-textFaint">On the call</h3>
            <ul className="grid gap-3">
              {[
                "We pin down the problem, the scope and a realistic timeline.",
                "You talk to the people who build. No sales pitch.",
                "An honest read on fit. If we are not the right team, we say so.",
              ].map((item) => (
                <li key={item} className="grid grid-cols-[18px_minmax(0,1fr)] gap-2.5 text-[0.9062rem] leading-snug">
                  <FiCheck aria-hidden className="mt-[0.1875rem] text-accentGreen" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center gap-3 border-t border-darkBorder pt-3 md:mt-auto md:pt-[1.125rem]">
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primaryColor to-accentGreen font-mono text-xs font-semibold text-accentContrast">
              NM
            </span>
            <span>
              <b className="block text-[0.9062rem] font-semibold leading-tight text-white">Nikola Mirilo</b>
              <span className="mt-1 block font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-textColor">partner · engineering</span>
            </span>
          </div>
        </aside>
        <div ref={mainRef} className="flex min-w-0 flex-col px-4 pb-5 pt-5 md:px-7 md:pb-6 md:pt-7">
          {isOpen && view}
        </div>
      </div>
    </dialog>
  );
}
