import { t, type BlockOf } from "@/content/schema";
import { OpenBadge } from "../open-badge";
import { SiteImage } from "../site-image";
import { PrimaryActions, type BlockProps } from "./shared";

export function HeroBlock({ block, content, locale }: BlockProps<BlockOf<"hero">>) {
  const title = t(block.title, locale) || content.name;
  const tagline = t(block.tagline, locale);
  const image = block.image;
  const alt = image ? t(image.alt, locale) : "";
  const badge = block.showStatus ? (
    <OpenBadge hours={content.hours} closures={content.closures} locale={locale} />
  ) : null;
  // Layouts built around a photo fall back to the centred one when there is none.
  const variant = !image && block.variant !== "editorial" ? "centered" : block.variant;

  if (variant === "full" && image) {
    return (
      <section
        id={block.id}
        className="relative isolate flex min-h-[34rem] items-end overflow-hidden @3xl:min-h-[40rem]"
      >
        <SiteImage src={image.src} alt={alt} sizes="100vw" priority className="-z-20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-site-bg via-site-bg/70 to-site-bg/10" />
        <div className="mx-auto w-full max-w-6xl space-y-6 px-5 pt-32 pb-14">
          {badge}
          <h1 className="max-w-3xl font-site-display text-5xl leading-[1.02] @3xl:text-7xl">{title}</h1>
          <p className="max-w-xl text-lg text-site-muted @3xl:text-xl">{tagline}</p>
          <PrimaryActions content={content} locale={locale} />
        </div>
      </section>
    );
  }

  if (variant === "editorial") {
    return (
      <section id={block.id} className="mx-auto max-w-6xl px-5 pt-12 pb-site @3xl:pt-20">
        <div className="grid gap-8 @3xl:grid-cols-12 @3xl:items-end">
          <h1 className="font-site-display text-6xl leading-[0.95] tracking-tight @3xl:col-span-7 @3xl:text-8xl">
            {title}
          </h1>
          <div className="space-y-5 @3xl:col-span-5">
            {badge}
            <p className="text-lg text-site-muted">{tagline}</p>
            <PrimaryActions content={content} locale={locale} />
          </div>
        </div>
        {image && (
          <div className="relative mt-10 aspect-[16/8] overflow-hidden rounded-site border border-site-line bg-site-line">
            <SiteImage src={image.src} alt={alt} sizes="(min-width: 1200px) 1152px, 100vw" priority />
          </div>
        )}
      </section>
    );
  }

  if (variant === "centered") {
    return (
      <section id={block.id} className="mx-auto max-w-6xl px-5 pt-14 pb-site text-center @3xl:pt-20">
        <div className="mx-auto max-w-3xl space-y-6">
          {content.logo && (
            <div className="relative mx-auto size-20 overflow-hidden rounded-site">
              <SiteImage src={content.logo.src} alt={t(content.logo.alt, locale)} sizes="80px" priority />
            </div>
          )}
          {badge && <div className="flex justify-center">{badge}</div>}
          <h1 className="font-site-display text-5xl leading-[1.02] @3xl:text-7xl">{title}</h1>
          <p className="text-lg text-site-muted @3xl:text-xl">{tagline}</p>
          <PrimaryActions content={content} locale={locale} center />
        </div>
        {image && (
          <div className="relative mt-12 aspect-[16/7] overflow-hidden rounded-site bg-site-line">
            <SiteImage src={image.src} alt={alt} sizes="(min-width: 1200px) 1152px, 100vw" priority />
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      id={block.id}
      className="mx-auto grid max-w-6xl gap-10 px-5 pt-10 pb-site @3xl:grid-cols-2 @3xl:items-center @3xl:pt-16"
    >
      <div className="space-y-6">
        {badge}
        <h1 className="font-site-display text-5xl leading-[1.02] @3xl:text-6xl">{title}</h1>
        <p className="text-lg text-site-muted @3xl:text-xl">{tagline}</p>
        <PrimaryActions content={content} locale={locale} />
      </div>
      {image && (
        <div className="relative aspect-[4/3] overflow-hidden rounded-site bg-site-line shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)]">
          <SiteImage src={image.src} alt={alt} sizes="(min-width: 1200px) 576px, 100vw" priority />
        </div>
      )}
    </section>
  );
}
