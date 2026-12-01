import { WEEKDAYS, type Closure, type TimeRange, type WeeklyHours, type Weekday } from "./schema";

export const SITE_TIMEZONE = "Europe/Rome";

export type ZonedMoment = {
  /** YYYY-MM-DD in the target timezone */
  date: string;
  weekday: Weekday;
  /** minutes since local midnight */
  minutes: number;
};

const WEEKDAY_FROM_INTL: Record<string, Weekday> = {
  Mon: "mon",
  Tue: "tue",
  Wed: "wed",
  Thu: "thu",
  Fri: "fri",
  Sat: "sat",
  Sun: "sun",
};

/** Wall-clock date, weekday and minutes of `instant` in `timeZone`. */
export function toZoned(instant: Date, timeZone = SITE_TIMEZONE): ZonedMoment {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    weekday: WEEKDAY_FROM_INTL[get("weekday")],
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

const crossesMidnight = (r: TimeRange) => toMinutes(r.to) <= toMinutes(r.from);

/** Add days to an ISO date without touching timezones (pure calendar math). */
export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekdayOf(isoDate: string): Weekday {
  const index = new Date(`${isoDate}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return WEEKDAYS[(index + 6) % 7];
}

export function closureOn(isoDate: string, closures: Closure[]): Closure | undefined {
  return closures.find((c) => c.from <= isoDate && isoDate <= c.to);
}

export type OpenStatus =
  | { open: true; closesAt: string }
  | { open: false; closure?: Closure; next?: { date: string; weekday: Weekday; time: string } };

/**
 * Is the business open at `instant`? Ranges that end before they start cross
 * midnight; a special closure on a day cancels every range that starts that day.
 */
export function getOpenStatus(
  hours: WeeklyHours,
  closures: Closure[],
  instant: Date,
  timeZone = SITE_TIMEZONE,
): OpenStatus {
  const now = toZoned(instant, timeZone);
  const todayClosure = closureOn(now.date, closures);

  if (!todayClosure) {
    for (const range of hours[now.weekday]) {
      const from = toMinutes(range.from);
      const to = crossesMidnight(range) ? 24 * 60 : toMinutes(range.to);
      if (now.minutes >= from && now.minutes < to) return { open: true, closesAt: range.to };
    }
  }

  // Tail of yesterday's late-night range (e.g. 19:00–01:00 seen at 00:30).
  const yesterday = addDays(now.date, -1);
  if (!closureOn(yesterday, closures)) {
    for (const range of hours[weekdayOf(yesterday)]) {
      if (crossesMidnight(range) && now.minutes < toMinutes(range.to)) {
        return { open: true, closesAt: range.to };
      }
    }
  }

  return { open: false, closure: todayClosure, next: findNextOpening(hours, closures, now) };
}

function findNextOpening(hours: WeeklyHours, closures: Closure[], now: ZonedMoment) {
  // Long closures (e.g. a month of renovation) are covered by looking 90 days ahead.
  for (let offset = 0; offset < 90; offset++) {
    const date = addDays(now.date, offset);
    if (closureOn(date, closures)) continue;
    const weekday = weekdayOf(date);
    const starts = hours[weekday]
      .map((r) => r.from)
      .filter((from) => offset > 0 || toMinutes(from) > now.minutes)
      .sort();
    if (starts.length) return { date, weekday, time: starts[0] };
  }
  return undefined;
}

/** Closures that are running now or start within `days` days. */
export function upcomingClosures(closures: Closure[], instant: Date, days = 21): Closure[] {
  const today = toZoned(instant).date;
  const horizon = addDays(today, days);
  return closures.filter((c) => c.to >= today && c.from <= horizon).sort((a, b) => a.from.localeCompare(b.from));
}

export const isAlwaysClosed = (hours: WeeklyHours) => WEEKDAYS.every((d) => hours[d].length === 0);
