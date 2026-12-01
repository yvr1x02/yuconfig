"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@/content/schema";

const noop = () => () => {};

/**
 * Links to the Italian and English versions. The public address depends on how
 * the site is reached (`/s/<slug>[/en]` on the platform, `/[en]` on a subdomain
 * or custom domain) and the page is served from an internal rewritten path, so
 * the links are built from the address in the browser. During server rendering
 * the `fallback` paths are used. In the configurator preview the parent passes
 * `onChange` and no navigation happens.
 */
export function LanguageSwitch({
  locale,
  onChange,
  label,
  fallback,
}: {
  locale: Locale;
  onChange?: (locale: Locale) => void;
  label: string;
  fallback?: Record<Locale, string>;
}) {
  const pathname = useSyncExternalStore(
    noop,
    () => window.location.pathname,
    () => null,
  );

  const href = (target: Locale) => {
    if (pathname === null) return fallback?.[target] ?? (target === "en" ? "en" : ".");
    const base = pathname.replace(/\/en\/?$/, "").replace(/\/$/, "");
    return target === "en" ? `${base}/en` : base || "/";
  };

  return (
    <nav
      aria-label={label}
      className="flex items-center rounded-full border border-site-line p-0.5 text-xs font-semibold"
    >
      {(["it", "en"] as const).map((l) => {
        const active = l === locale;
        const className = `rounded-full px-2.5 py-1 uppercase transition-colors ${active ? "bg-site-ink text-site-bg" : "text-site-muted hover:text-site-ink"}`;
        return onChange ? (
          <button key={l} type="button" aria-pressed={active} className={className} onClick={() => onChange(l)}>
            {l}
          </button>
        ) : (
          <a key={l} href={href(l)} hrefLang={l} aria-current={active ? "page" : undefined} className={className}>
            {l}
          </a>
        );
      })}
    </nav>
  );
}
