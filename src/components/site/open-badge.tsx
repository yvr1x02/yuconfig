"use client";

import { addDays, getOpenStatus, toZoned } from "@/content/hours";
import { dict } from "@/content/i18n";
import type { Closure, Locale, WeeklyHours } from "@/content/schema";
import { useNow } from "./use-now";

export function OpenBadge({ hours, closures, locale }: { hours: WeeklyHours; closures: Closure[]; locale: Locale }) {
  const now = useNow();
  const d = dict(locale);

  if (!now) {
    // Reserve the space so the layout does not jump after hydration.
    return <span className="inline-block h-8 w-40" aria-hidden />;
  }

  const status = getOpenStatus(hours, closures, now);
  let detail = "";
  if (status.open) {
    detail = d.closesAt(status.closesAt);
  } else if (status.next) {
    const today = toZoned(now).date;
    const when =
      status.next.date === today
        ? d.today
        : status.next.date === addDays(today, 1)
          ? d.tomorrow
          : d.weekdays[status.next.weekday].toLowerCase();
    detail = d.opensAt(when, status.next.time);
  }

  return (
    <span
      role="status"
      className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full border border-site-line bg-site-surface px-3 py-1.5 text-sm text-site-ink"
    >
      <span
        aria-hidden
        className={`size-2 rounded-full ${status.open ? "bg-emerald-500 shadow-[0_0_0_4px_rgb(16_185_129/0.2)]" : "bg-site-muted"}`}
      />
      <strong className="font-semibold">
        {!status.open && status.closure ? d.closedToday : status.open ? d.openNow : d.closedNow}
      </strong>
      {detail && <span className="text-site-muted">· {detail}</span>}
    </span>
  );
}
