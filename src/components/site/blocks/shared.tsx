import type { ReactNode } from "react";
import { dict, telHref, whatsappHref } from "@/content/i18n";
import { t, type Block, type Locale, type SiteContent } from "@/content/schema";
import { defaultTitle, SECTORS_BY_ID } from "@/content/sectors";
import { mapsUrl } from "@/content/seo";

export type BlockProps<B extends Block = Block> = {
  block: B;
  content: SiteContent;
  locale: Locale;
  /** Alternating background, decided by the block's position on the page. */
  tone: "bg" | "surface";
};

export function blockTitle(block: Block, content: SiteContent, locale: Locale): string {
  return t(block.title, locale) || defaultTitle(content.sector, block.type, locale);
}

export function Section({
  block,
  tone,
  children,
  className = "",
  labelledBy = true,
}: {
  block: Block;
  tone: "bg" | "surface";
  children: ReactNode;
  className?: string;
  labelledBy?: boolean;
}) {
  return (
    <section
      id={block.id}
      aria-labelledby={labelledBy ? `${block.id}-title` : undefined}
      className={`scroll-mt-28 ${tone === "surface" ? "border-y border-site-line bg-site-surface" : ""} ${className}`}
    >
      <div className="mx-auto max-w-6xl px-5 py-site">{children}</div>
    </section>
  );
}

export function SectionTitle({
  block,
  children,
  className = "",
}: {
  block: Block;
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2 id={`${block.id}-title`} className={`font-site-display text-4xl leading-tight @3xl:text-5xl ${className}`}>
      {children}
    </h2>
  );
}

export function Paragraphs({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`space-y-4 ${className}`}>
      {text
        .split(/\n{2,}/)
        .filter(Boolean)
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
    </div>
  );
}

export const buttonPrimary =
  "inline-block rounded-site-button bg-site-accent px-5 py-3 font-semibold text-site-accent-ink transition-opacity hover:opacity-90";
export const buttonSecondary =
  "inline-block rounded-site-button border border-site-ink/20 px-5 py-3 font-semibold transition-colors hover:border-site-ink";

export function PrimaryActions({
  content,
  locale,
  center = false,
}: {
  content: SiteContent;
  locale: Locale;
  center?: boolean;
}) {
  const d = dict(locale);
  const { phone, whatsapp, bookingUrl } = content.contact;
  const booking = SECTORS_BY_ID[content.sector].booking[locale];
  return (
    <div className={`flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>
      {bookingUrl ? (
        <a href={bookingUrl} className={buttonPrimary} rel="noopener">
          {booking}
        </a>
      ) : (
        phone && (
          <a href={telHref(phone)} className={buttonPrimary}>
            {d.call} {phone}
          </a>
        )
      )}
      {whatsapp && (
        <a href={whatsappHref(whatsapp)} className={buttonSecondary} rel="noopener">
          {d.whatsapp}
        </a>
      )}
      <a href={mapsUrl(content)} className={buttonSecondary} rel="noopener">
        {d.directions}
      </a>
    </div>
  );
}
