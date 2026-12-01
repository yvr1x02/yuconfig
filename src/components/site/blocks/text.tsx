import { t, type BlockOf } from "@/content/schema";
import { SiteImage } from "../site-image";
import { blockTitle, buttonPrimary, Paragraphs, Section, SectionTitle, type BlockProps } from "./shared";

export function AboutBlock({ block, content, locale, tone }: BlockProps<BlockOf<"about">>) {
  const title = blockTitle(block, content, locale);
  const text = t(block.text, locale);

  if (block.variant === "centered") {
    return (
      <Section block={block} tone={tone}>
        <div className="mx-auto max-w-3xl space-y-6 text-center">
          <SectionTitle block={block}>{title}</SectionTitle>
          <Paragraphs text={text} className="text-lg leading-relaxed text-site-ink/85 @3xl:text-xl" />
        </div>
      </Section>
    );
  }

  if (block.variant === "image" && block.image) {
    return (
      <Section block={block} tone={tone}>
        <div className="grid gap-10 @3xl:grid-cols-2 @3xl:items-center">
          <div className="relative aspect-[4/5] overflow-hidden rounded-site bg-site-line @3xl:aspect-[4/5]">
            <SiteImage
              src={block.image.src}
              alt={t(block.image.alt, locale)}
              sizes="(min-width: 1024px) 560px, 100vw"
            />
          </div>
          <div className="space-y-6">
            <SectionTitle block={block}>{title}</SectionTitle>
            <Paragraphs text={text} className="text-lg leading-relaxed text-site-ink/85" />
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section block={block} tone={tone}>
      <div className="grid gap-6 @3xl:grid-cols-12">
        <div className="@3xl:col-span-4">
          <SectionTitle block={block}>{title}</SectionTitle>
        </div>
        <Paragraphs text={text} className="text-lg leading-relaxed text-site-ink/85 @3xl:col-span-8 @3xl:text-xl" />
      </div>
    </Section>
  );
}

export function TextBlock({ block, content, locale, tone }: BlockProps<BlockOf<"text">>) {
  const title = blockTitle(block, content, locale);
  const text = t(block.text, locale);
  if (block.variant === "highlight") {
    return (
      <Section block={block} tone="bg" labelledBy={Boolean(title)}>
        <div className="rounded-site bg-site-accent p-8 text-site-accent-ink @3xl:p-12">
          {title && (
            <h2 id={`${block.id}-title`} className="mb-4 font-site-display text-3xl @3xl:text-4xl">
              {title}
            </h2>
          )}
          <Paragraphs text={text} className="max-w-3xl text-lg leading-relaxed" />
        </div>
      </Section>
    );
  }
  return (
    <Section block={block} tone={tone} labelledBy={Boolean(title)}>
      <div className="mx-auto max-w-3xl space-y-5">
        {title && <SectionTitle block={block}>{title}</SectionTitle>}
        <Paragraphs text={text} className="text-lg leading-relaxed text-site-ink/85" />
      </div>
    </Section>
  );
}

export function QuoteBlock({ block, locale, tone }: BlockProps<BlockOf<"quote">>) {
  const text = t(block.text, locale);
  if (block.variant === "large") {
    return (
      <Section block={block} tone={tone} labelledBy={false}>
        <figure className="mx-auto max-w-4xl text-center">
          <span aria-hidden className="block font-site-display text-7xl leading-none text-site-accent">
            “
          </span>
          <blockquote className="font-site-display text-3xl leading-snug @3xl:text-5xl">{text}</blockquote>
          {block.author && <figcaption className="mt-6 text-site-muted">— {block.author}</figcaption>}
        </figure>
      </Section>
    );
  }
  return (
    <Section block={block} tone={tone} labelledBy={false}>
      <figure className="mx-auto max-w-3xl border-l-4 border-site-accent pl-6">
        <blockquote className="text-xl leading-relaxed italic @3xl:text-2xl">{text}</blockquote>
        {block.author && <figcaption className="mt-4 text-sm text-site-muted">— {block.author}</figcaption>}
      </figure>
    </Section>
  );
}

export function BannerBlock({ block, locale }: BlockProps<BlockOf<"banner">>) {
  const text = t(block.text, locale);
  const label = t(block.linkLabel, locale);
  const link =
    block.linkUrl && label ? (
      <a
        href={block.linkUrl}
        rel="noopener"
        className={
          block.variant === "accent"
            ? "inline-block shrink-0 rounded-site-button bg-site-accent-ink px-5 py-2.5 font-semibold text-site-accent"
            : `${buttonPrimary} shrink-0`
        }
      >
        {label}
      </a>
    ) : null;

  if (block.variant === "accent") {
    return (
      <aside id={block.id} aria-label={text} className="bg-site-accent text-site-accent-ink">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-5 py-8 @3xl:flex-row @3xl:items-center @3xl:justify-between">
          <p className="font-site-display text-2xl @3xl:text-3xl">{text}</p>
          {link}
        </div>
      </aside>
    );
  }
  return (
    <aside id={block.id} aria-label={text} className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-col items-start gap-4 rounded-site border-2 border-site-accent p-6 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:p-8">
        <p className="font-site-display text-2xl">{text}</p>
        {link}
      </div>
    </aside>
  );
}
