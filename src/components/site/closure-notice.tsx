"use client";

import { upcomingClosures } from "@/content/hours";
import { dict, formatShortDate } from "@/content/i18n";
import { t, type Closure, type Locale } from "@/content/schema";
import { useNow } from "./use-now";

/** Banner for special closures that are running now or start soon. */
export function ClosureNotice({ closures, locale }: { closures: Closure[]; locale: Locale }) {
  const now = useNow();
  if (!now) return null;
  const soon = upcomingClosures(closures, now);
  if (!soon.length) return null;
  const d = dict(locale);

  return (
    <div role="note" className="bg-site-accent px-4 py-2.5 text-center text-sm text-site-accent-ink">
      {soon.map((c) => {
        const note = t(c.note, locale);
        return (
          <p key={c.id}>
            <strong>{d.closureFromTo(formatShortDate(c.from, locale), formatShortDate(c.to, locale))}</strong>
            {note && ` — ${note}`}
          </p>
        );
      })}
    </div>
  );
}
