"use client";

import { toZoned } from "@/content/hours";
import { dict } from "@/content/i18n";
import { WEEKDAYS, type Locale, type WeeklyHours } from "@/content/schema";
import { useNow } from "./use-now";

export function HoursTable({ hours, locale }: { hours: WeeklyHours; locale: Locale }) {
  const now = useNow();
  const today = now ? toZoned(now).weekday : null;
  const d = dict(locale);

  return (
    <dl className="divide-y divide-site-line">
      {WEEKDAYS.map((day) => {
        const ranges = hours[day];
        const isToday = day === today;
        return (
          <div
            key={day}
            className={`flex items-baseline justify-between gap-4 py-2.5 ${isToday ? "font-semibold text-site-ink" : "text-site-muted"}`}
          >
            <dt className="flex items-center gap-2">
              {d.weekdays[day]}
              {isToday && (
                <span className="rounded-full bg-site-accent px-2 py-0.5 text-[0.7rem] tracking-wide text-site-accent-ink uppercase">
                  {d.today}
                </span>
              )}
            </dt>
            <dd className="text-right tabular-nums">
              {ranges.length ? ranges.map((r) => `${r.from}–${r.to}`).join(" · ") : d.closed}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
