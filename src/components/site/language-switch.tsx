"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/content/schema";

/**
 * Works on both public URL shapes: `/s/<slug>[/en]` on the platform domain and
 * `/[en]` on a subdomain or custom domain. In the configurator preview the
 * parent passes `onChange` and no navigation happens.
 */
export function LanguageSwitch({
  locale,
  onChange,
  label,
}: {
  locale: Locale;
  onChange?: (locale: Locale) => void;
  label: string;
}) {
  const pathname = usePathname() ?? "/";
  const base = pathname.replace(/\/en\/?$/, "").replace(/\/$/, "");
  const href = (target: Locale) => (target === "en" ? `${base}/en` : base || "/");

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
