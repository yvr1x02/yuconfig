"use client";

import { useEffect, useRef, useState } from "react";

type Item = { href: string; label: string };

/**
 * Section links. Wide screens: inline in the header. Phones: a scrollable row
 * under the header. The section currently on screen is highlighted.
 */
export function SectionNav({ items, label, variant }: { items: Item[]; label: string; variant: "inline" | "row" }) {
  const [active, setActive] = useState<string>();
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const targets = items
      .map((i) => document.getElementById(i.href.slice(1)))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(`#${visible[0].target.id}`);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [items]);

  // Keep the active chip visible in the phone row.
  useEffect(() => {
    if (variant !== "row" || !active) return;
    row.current
      ?.querySelector(`[href="${CSS.escape(active)}"]`)
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [active, variant]);

  if (variant === "inline") {
    return (
      <nav aria-label={label} className="hidden items-center gap-6 text-sm @4xl:flex">
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            aria-current={active === item.href ? "location" : undefined}
            className={`transition-colors hover:text-site-ink ${active === item.href ? "text-site-ink" : "text-site-muted"}`}
          >
            {item.label}
          </a>
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label={label} className="border-t border-site-line @4xl:hidden">
      <div ref={row} className="flex [scrollbar-width:none] gap-1 overflow-x-auto px-3 py-2">
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            aria-current={active === item.href ? "location" : undefined}
            className={`shrink-0 rounded-site-button px-3 py-1.5 text-sm transition-colors ${
              active === item.href ? "bg-site-ink text-site-bg" : "text-site-muted hover:text-site-ink"
            }`}
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
