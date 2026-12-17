/**
 * When intro calls can be booked: working hours, Serbian public holidays and
 * the free times built from them. Pure functions, so they are easy to test.
 *
 * Every time here is wall-clock time in SCHEDULE_TIME_ZONE. Visitors see the
 * free times converted to their own time zone in the booking dialog.
 */

export const SCHEDULE_TIME_ZONE = "Europe/Belgrade";

/** Length of an intro call, and the step between start times. */
export const CALL_MINUTES = 30;

/** How soon a call can start, counted from the moment of booking. */
export const MIN_NOTICE_MINUTES = 4 * 60;

/** How far ahead calls can be booked. */
export const BOOKING_WINDOW_DAYS = 30;

/**
 * Working hours per weekday, 0 = Sunday. A call can start at any half hour
 * from `from` and must end by `to`. `null` means no calls that day.
 */
export const WEEKLY_HOURS: Record<number, { from: string; to: string } | null> = {
  0: null,
  1: { from: "12:00", to: "23:00" },
  2: { from: "12:00", to: "23:00" },
  3: { from: "12:00", to: "23:00" },
  4: { from: "12:00", to: "23:00" },
  5: { from: "12:00", to: "23:00" },
  6: { from: "09:00", to: "23:00" },
};

/**
 * Extra days off, e.g. a holiday trip: "YYYY-MM-DD" in SCHEDULE_TIME_ZONE.
 * Public holidays don't need to be listed: serbianHolidays() covers them.
 */
export const BLOCKED_DATES: string[] = [];

/* ---------- dates ---------- */

const pad = (n: number) => String(n).padStart(2, "0");

/** A calendar day as "YYYY-MM-DD". Month is 1-12. */
export const ymd = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

/** Day arithmetic on calendar days, done in UTC so no time zone gets in the way. */
const addDays = (key: string, days: number) => {
  const [y, m, d] = key.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return ymd(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
};
const weekday = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
};

/**
 * Orthodox Easter Sunday as a Gregorian date. Meeus' Julian algorithm, then
 * the 13-day gap between the calendars, which holds from 1900 to 2099.
 */
export function orthodoxEaster(year: number): string {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  return addDays(ymd(year, month, day), 13);
}

/**
 * Serbia's non-working public holidays for one year (Law on State and Other
 * Holidays): New Year (1-2 Jan), Orthodox Christmas (7 Jan), Statehood Day
 * (15-16 Feb), Orthodox Easter (Good Friday to Easter Monday), Labour Day
 * (1-2 May) and Armistice Day (11 Nov). When New Year, Statehood Day, Labour
 * Day or Armistice Day falls on a Sunday, the next working day is off too.
 */
export function serbianHolidays(year: number): Set<string> {
  const easter = orthodoxEaster(year);
  const movable = [
    ymd(year, 1, 1),
    ymd(year, 1, 2),
    ymd(year, 2, 15),
    ymd(year, 2, 16),
    ymd(year, 5, 1),
    ymd(year, 5, 2),
    ymd(year, 11, 11),
  ];
  const days = new Set<string>([
    ...movable,
    ymd(year, 1, 7),
    addDays(easter, -2),
    addDays(easter, -1),
    easter,
    addDays(easter, 1),
  ]);
  for (const day of movable) {
    if (weekday(day) !== 0) continue;
    let next = addDays(day, 1);
    while (days.has(next) || weekday(next) === 0) next = addDays(next, 1);
    days.add(next);
  }
  return days;
}

/** True when no calls can be booked on this day. */
export function isDayOff(key: string): boolean {
  const year = Number(key.slice(0, 4));
  return (
    !WEEKLY_HOURS[weekday(key)] ||
    BLOCKED_DATES.includes(key) ||
    serbianHolidays(year).has(key)
  );
}

/* ---------- time zones ---------- */

const partsFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: SCHEDULE_TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** Wall-clock parts of an instant in SCHEDULE_TIME_ZONE. */
function zonedParts(ms: number) {
  const p = Object.fromEntries(
    partsFormat.formatToParts(new Date(ms)).map((x) => [x.type, x.value])
  );
  return {
    y: Number(p.year),
    m: Number(p.month),
    d: Number(p.day),
    h: Number(p.hour),
    min: Number(p.minute),
    s: Number(p.second),
  };
}

/** The calendar day of an instant in SCHEDULE_TIME_ZONE. */
export const zonedDay = (ms: number) => {
  const p = zonedParts(ms);
  return ymd(p.y, p.m, p.d);
};

/** How far SCHEDULE_TIME_ZONE is ahead of UTC at an instant, in ms. */
function offsetAt(ms: number) {
  const p = zonedParts(ms);
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - Math.floor(ms / 1000) * 1000;
}

/** The instant of a wall-clock time in SCHEDULE_TIME_ZONE. */
export function zonedTime(key: string, hhmm: string): number {
  const [y, m, d] = key.split("-").map(Number);
  const [h, min] = hhmm.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h, min);
  const first = guess - offsetAt(guess);
  // Around a daylight saving change the offset at the answer can differ from
  // the offset at the guess, so check once more.
  return guess - offsetAt(first);
}

/* ---------- free times ---------- */

/**
 * Every bookable start time from `now` to the end of the booking window,
 * as epoch ms, before taking out calls that are already booked.
 */
export function candidateSlots(now: number = Date.now()): number[] {
  const earliest = now + MIN_NOTICE_MINUTES * 60_000;
  const step = CALL_MINUTES * 60_000;
  const slots: number[] = [];
  let day = zonedDay(now);
  for (let i = 0; i <= BOOKING_WINDOW_DAYS; i++, day = addDays(day, 1)) {
    if (isDayOff(day)) continue;
    const hours = WEEKLY_HOURS[weekday(day)]!;
    const end = zonedTime(day, hours.to);
    for (let t = zonedTime(day, hours.from); t + step <= end; t += step) {
      if (t >= earliest) slots.push(t);
    }
  }
  return slots;
}

/** True when `ms` is one of the start times the schedule offers right now. */
export const isBookableSlot = (ms: number, now: number = Date.now()) =>
  candidateSlots(now).includes(ms);
