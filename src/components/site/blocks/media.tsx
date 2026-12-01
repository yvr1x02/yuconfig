import { dict, telHref, whatsappHref } from "@/content/i18n";
import { t, type BlockOf } from "@/content/schema";
import { mapsUrl } from "@/content/seo";
import { HoursTable } from "../hours-table";
import { SiteImage } from "../site-image";
import { blockTitle, Section, SectionTitle, type BlockProps } from "./shared";

export function GalleryBlock({ block, content, locale, tone }: BlockProps<BlockOf<"gallery">>) {
  const title = t(block.title, locale);
  const images = block.images;
  if (!images.length) return null;
  const heading = title ? (
    <SectionTitle block={block} className="mb-10">
      {title}
    </SectionTitle>
  ) : null;
  const label = title || blockTitle(block, content, locale);

  if (block.variant === "strip") {
    return (
      <section id={block.id} aria-label={label} className={`py-site ${tone === "surface" ? "bg-site-surface" : ""}`}>
        <div className="mx-auto max-w-6xl px-5">{heading}</div>
        <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 @6xl:px-[calc((100%-72rem)/2+1.25rem)]">
          {images.map((img, i) => (
            <li
              key={img.src + i}
              className="relative aspect-[4/3] w-[80%] shrink-0 snap-start overflow-hidden rounded-site bg-site-line @3xl:w-[44%]"
            >
              <SiteImage src={img.src} alt={t(img.alt, locale)} sizes="(min-width: 1024px) 520px, 80vw" />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (block.variant === "grid") {
    return (
      <Section block={block} tone={tone} labelledBy={Boolean(title)}>
        {heading}
        <ul className="grid grid-cols-2 gap-3 @3xl:grid-cols-3 @3xl:gap-5">
          {images.map((img, i) => (
            <li key={img.src + i} className="relative aspect-square overflow-hidden rounded-site bg-site-line">
              <SiteImage src={img.src} alt={t(img.alt, locale)} sizes="(min-width: 1024px) 380px, 50vw" />
            </li>
          ))}
        </ul>
      </Section>
    );
  }

  // Mosaic: 1 image = wide band, 2 = side by side, 3+ = large lead image with smaller ones.
  const mosaic = images.length >= 3;
  return (
    <Section block={block} tone={tone} labelledBy={Boolean(title)}>
      {heading}
      <ul
        className={`grid gap-3 @3xl:gap-5 ${images.length === 1 ? "" : mosaic ? "grid-cols-2 @3xl:grid-cols-3" : "grid-cols-2"}`}
      >
        {images.map((img, i) => {
          const lead = mosaic && i === 0;
          const shape =
            images.length === 1
              ? "aspect-[16/7]"
              : lead
                ? "col-span-2 aspect-[4/3] @3xl:row-span-2 @3xl:aspect-auto"
                : mosaic
                  ? "aspect-square"
                  : "aspect-[4/3]";
          return (
            <li key={img.src + i} className={`relative overflow-hidden rounded-site bg-site-line ${shape}`}>
              <SiteImage
                src={img.src}
                alt={t(img.alt, locale)}
                sizes={
                  lead || images.length === 1 ? "(min-width: 1024px) 760px, 100vw" : "(min-width: 1024px) 380px, 50vw"
                }
              />
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function InfoBlock({ block, content, locale, tone }: BlockProps<BlockOf<"info">>) {
  const d = dict(locale);
  const title = blockTitle(block, content, locale);
  const { phone, whatsapp, email } = content.contact;
  const link = "underline decoration-site-line underline-offset-4 hover:decoration-site-ink";

  const where = (
    <div>
      <h3 className="text-sm font-semibold tracking-[0.18em] text-site-muted uppercase">{d.whereTitle}</h3>
      <address className="mt-4 space-y-1 text-lg not-italic">
        <p>{content.address.street}</p>
        <p>
          {content.address.postalCode} {content.address.city} ({content.address.province})
        </p>
      </address>
      <ul className="mt-5 space-y-2">
        {phone && (
          <li>
            <a className={link} href={telHref(phone)}>
              {phone}
            </a>
          </li>
        )}
        {whatsapp && (
          <li>
            <a className={link} href={whatsappHref(whatsapp)} rel="noopener">
              {d.whatsapp} {whatsapp}
            </a>
          </li>
        )}
        {email && (
          <li>
            <a className={link} href={`mailto:${email}`}>
              {email}
            </a>
          </li>
        )}
      </ul>
      <a
        href={mapsUrl(content)}
        rel="noopener"
        className="mt-6 inline-block rounded-site-button bg-site-ink px-5 py-3 font-semibold text-site-bg transition-opacity hover:opacity-90"
      >
        {d.directions} →
      </a>
    </div>
  );

  const hours = (
    <div>
      <h3 className="text-sm font-semibold tracking-[0.18em] text-site-muted uppercase">{d.hoursTitle}</h3>
      <div className="mt-3">
        <HoursTable hours={content.hours} locale={locale} />
      </div>
    </div>
  );

  return (
    <Section block={block} tone={tone}>
      <SectionTitle block={block}>{title}</SectionTitle>
      {block.variant === "stacked" ? (
        <div className="mt-10 max-w-xl space-y-12">
          {hours}
          {where}
        </div>
      ) : (
        <div className="mt-10 grid gap-14 @3xl:grid-cols-2">
          {hours}
          {where}
        </div>
      )}
    </Section>
  );
}
