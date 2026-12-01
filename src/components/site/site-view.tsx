import { dict, formatPrice, telHref, whatsappHref } from "@/content/i18n";
import { t, type Locale, type MenuCategory, type ProductCategory, type SiteContent } from "@/content/schema";
import { mapsUrl } from "@/content/seo";
import { THEMES_BY_ID, themeStyle } from "@/content/themes";
import { ClosureNotice } from "./closure-notice";
import { HoursTable } from "./hours-table";
import { LanguageSwitch } from "./language-switch";
import { OpenBadge } from "./open-badge";
import { SiteImage } from "./site-image";

export type SiteViewProps = {
  content: SiteContent;
  locale: Locale;
  /** Demo sites show a notice that the business is invented. */
  isDemo?: boolean;
  /** Platform URL for the "made with" credit. */
  platformUrl?: string;
  /** Configurator preview: switch language in place instead of navigating. */
  onLocaleChange?: (locale: Locale) => void;
};

/**
 * The public website of a business. Pure presentational component: it renders
 * the same on the server (live sites) and in the browser (configurator preview).
 * Layout uses container queries, so the preview frame shows the real mobile
 * layout without an iframe.
 */
export function SiteView({ content, locale, isDemo, platformUrl, onLocaleChange }: SiteViewProps) {
  const d = dict(locale);
  const theme = THEMES_BY_ID[content.theme];
  const isRestaurant = content.sector === "restaurant";
  const bilingual = content.locales.includes("en");

  const nav = [
    { href: "#about", label: d.nav.about },
    isRestaurant ? { href: "#menu", label: d.nav.menu } : { href: "#products", label: d.nav.products },
    { href: "#hours", label: d.nav.hours },
  ];

  return (
    <div
      style={themeStyle(content.theme)}
      className="@container min-h-full bg-site-bg font-site-body text-site-ink antialiased"
      lang={locale}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-site-ink focus:px-3 focus:py-2 focus:text-site-bg"
      >
        {d.skipToContent}
      </a>

      {isDemo && <p className="bg-site-ink px-4 py-2 text-center text-xs text-site-bg">{d.demoNotice}</p>}
      <ClosureNotice closures={content.closures} locale={locale} />

      <header className="sticky top-0 z-30 border-b border-site-line bg-site-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <a href="#main" className="font-site-display text-xl leading-tight @3xl:text-2xl">
            {content.name}
          </a>
          <nav aria-label={d.nav.about} className="hidden items-center gap-6 text-sm @3xl:flex">
            {nav.map((item) => (
              <a key={item.href} href={item.href} className="text-site-muted transition-colors hover:text-site-ink">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            {bilingual && <LanguageSwitch locale={locale} onChange={onLocaleChange} label={d.language} />}
            {content.contact.phone && (
              <a
                href={telHref(content.contact.phone)}
                className="hidden rounded-site bg-site-accent px-4 py-2 text-sm font-semibold text-site-accent-ink @xl:inline-block"
              >
                {d.call}
              </a>
            )}
          </div>
        </div>
      </header>

      <main id="main">
        <Hero content={content} locale={locale} variant={theme.hero} />
        <About content={content} locale={locale} />
        {content.sector === "restaurant" ? (
          <Menu menu={content.menu} locale={locale} />
        ) : (
          <Products categories={content.categories} locale={locale} />
        )}
        <Gallery content={content} locale={locale} />
        <HoursAndPlace content={content} locale={locale} />
      </main>

      <footer className="border-t border-site-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-site-muted @3xl:flex-row @3xl:items-center @3xl:justify-between">
          <p>
            <span className="font-site-display text-lg text-site-ink">{content.name}</span>
            <br />
            {content.address.street}, {content.address.postalCode} {content.address.city} ({content.address.province})
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {content.contact.instagram && (
              <a href={content.contact.instagram} className="underline-offset-4 hover:underline" rel="noopener">
                Instagram
              </a>
            )}
            {content.contact.facebook && (
              <a href={content.contact.facebook} className="underline-offset-4 hover:underline" rel="noopener">
                Facebook
              </a>
            )}
            {platformUrl && (
              <a href={platformUrl} className="underline-offset-4 hover:underline">
                {d.madeWith}
              </a>
            )}
          </div>
        </div>
      </footer>

      <MobileActionBar content={content} locale={locale} />
    </div>
  );
}

type SectionProps = { content: SiteContent; locale: Locale };

function PrimaryActions({ content, locale }: SectionProps) {
  const d = dict(locale);
  const { phone, whatsapp, bookingUrl } = content.contact;
  const primary =
    "rounded-site bg-site-accent px-5 py-3 font-semibold text-site-accent-ink transition-opacity hover:opacity-90";
  const secondary =
    "rounded-site border border-site-ink/20 px-5 py-3 font-semibold transition-colors hover:border-site-ink";
  return (
    <div className="flex flex-wrap gap-3">
      {bookingUrl ? (
        <a href={bookingUrl} className={primary} rel="noopener">
          {d.book}
        </a>
      ) : (
        phone && (
          <a href={telHref(phone)} className={primary}>
            {d.call} {phone}
          </a>
        )
      )}
      {whatsapp && (
        <a href={whatsappHref(whatsapp)} className={secondary} rel="noopener">
          {d.whatsapp}
        </a>
      )}
      <a href={mapsUrl(content)} className={secondary} rel="noopener">
        {d.directions}
      </a>
    </div>
  );
}

function Hero({ content, locale, variant }: SectionProps & { variant: "split" | "full" | "editorial" }) {
  const alt = t(content.hero.alt, locale);
  const badge = <OpenBadge hours={content.hours} closures={content.closures} locale={locale} />;

  if (variant === "full") {
    return (
      <section className="relative isolate flex min-h-[34rem] items-end overflow-hidden @3xl:min-h-[40rem]">
        <SiteImage src={content.hero.src} alt={alt} sizes="100vw" priority className="-z-20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-site-bg via-site-bg/70 to-site-bg/10" />
        <div className="mx-auto w-full max-w-6xl space-y-6 px-5 pt-32 pb-14">
          {badge}
          <h1 className="max-w-3xl font-site-display text-5xl leading-[1.02] @3xl:text-7xl">{content.name}</h1>
          <p className="max-w-xl text-lg text-site-muted @3xl:text-xl">{t(content.tagline, locale)}</p>
          <PrimaryActions content={content} locale={locale} />
        </div>
      </section>
    );
  }

  if (variant === "editorial") {
    return (
      <section className="mx-auto max-w-6xl px-5 pt-12 pb-16 @3xl:pt-20">
        <div className="grid gap-8 @3xl:grid-cols-12 @3xl:items-end">
          <h1 className="font-site-display text-6xl leading-[0.95] tracking-tight @3xl:col-span-7 @3xl:text-8xl">
            {content.name}
          </h1>
          <div className="space-y-5 @3xl:col-span-5">
            {badge}
            <p className="text-lg text-site-muted">{t(content.tagline, locale)}</p>
            <PrimaryActions content={content} locale={locale} />
          </div>
        </div>
        <div className="relative mt-10 aspect-[16/8] overflow-hidden rounded-site border border-site-line">
          <SiteImage src={content.hero.src} alt={alt} sizes="(min-width: 1200px) 1152px, 100vw" priority />
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-5 pt-10 pb-16 @3xl:grid-cols-2 @3xl:items-center @3xl:pt-16">
      <div className="space-y-6">
        {badge}
        <h1 className="font-site-display text-5xl leading-[1.02] @3xl:text-6xl">{content.name}</h1>
        <p className="text-lg text-site-muted @3xl:text-xl">{t(content.tagline, locale)}</p>
        <PrimaryActions content={content} locale={locale} />
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-site shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)]">
        <SiteImage src={content.hero.src} alt={alt} sizes="(min-width: 1200px) 576px, 100vw" priority />
      </div>
    </section>
  );
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 font-site-display text-4xl leading-tight @3xl:text-5xl">
      {children}
    </h2>
  );
}

function About({ content, locale }: SectionProps) {
  const d = dict(locale);
  return (
    <section aria-labelledby="about" className="border-y border-site-line bg-site-surface">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-16 @3xl:grid-cols-12 @3xl:py-24">
        <div className="@3xl:col-span-4">
          <SectionTitle id="about">{d.aboutTitle}</SectionTitle>
        </div>
        <p className="text-lg leading-relaxed text-site-ink/85 @3xl:col-span-8 @3xl:text-xl">
          {t(content.about, locale)}
        </p>
      </div>
    </section>
  );
}

function Menu({ menu, locale }: { menu: MenuCategory[]; locale: Locale }) {
  const d = dict(locale);
  if (!menu.length) return null;
  return (
    <section aria-labelledby="menu" className="mx-auto max-w-6xl px-5 py-16 @3xl:py-24">
      <SectionTitle id="menu">{d.menuTitle}</SectionTitle>
      {menu.length > 1 && (
        <nav aria-label={d.menuTitle} className="mt-6 flex gap-2 overflow-x-auto pb-2">
          {menu.map((c) => (
            <a
              key={c.id}
              href={`#menu-${c.id}`}
              className="shrink-0 rounded-full border border-site-line px-4 py-1.5 text-sm transition-colors hover:border-site-ink"
            >
              {t(c.name, locale)}
            </a>
          ))}
        </nav>
      )}
      <div className="mt-10 grid gap-x-16 gap-y-12 @3xl:grid-cols-2">
        {menu.map((category) => (
          <div key={category.id}>
            <h3
              id={`menu-${category.id}`}
              className="scroll-mt-24 border-b border-site-ink pb-2 text-sm font-semibold tracking-[0.18em] uppercase"
            >
              {t(category.name, locale)}
            </h3>
            <ul className="divide-y divide-site-line">
              {category.items.map((item) => (
                <li key={item.id} className="py-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-site-display text-xl">{t(item.name, locale)}</span>
                    <span aria-hidden className="flex-1 border-b border-dotted border-site-line" />
                    <span className="tabular-nums">
                      {item.price !== undefined ? formatPrice(item.price, locale) : d.priceOnRequest}
                    </span>
                  </div>
                  {t(item.description, locale) && <p className="mt-1 text-site-muted">{t(item.description, locale)}</p>}
                  {(item.tags.length > 0 || item.allergens.length > 0) && (
                    <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-site-muted">
                      {item.tags.map((tag) => (
                        <span key={tag} className="font-semibold text-site-accent">
                          {d.tags[tag]}
                        </span>
                      ))}
                      {item.allergens.length > 0 && (
                        <span>
                          {d.allergensTitle}: {item.allergens.map((a) => d.allergens[a]).join(", ")}
                        </span>
                      )}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-10 text-sm text-site-muted">{d.menuNote}</p>
    </section>
  );
}

function Products({ categories, locale }: { categories: ProductCategory[]; locale: Locale }) {
  const d = dict(locale);
  if (!categories.length) return null;
  return (
    <section aria-labelledby="products" className="mx-auto max-w-6xl px-5 py-16 @3xl:py-24">
      <SectionTitle id="products">{d.productsTitle}</SectionTitle>
      <div className="mt-10 space-y-14">
        {categories.map((category) => (
          <div key={category.id}>
            <h3 className="text-sm font-semibold tracking-[0.18em] text-site-muted uppercase">
              {t(category.name, locale)}
            </h3>
            <ul className="mt-5 grid gap-6 @xl:grid-cols-2 @4xl:grid-cols-3">
              {category.products.map((p) => (
                <li key={p.id} className="group overflow-hidden rounded-site border border-site-line bg-site-surface">
                  {p.image && (
                    <div className="relative aspect-[4/3] overflow-hidden bg-site-line">
                      <SiteImage
                        src={p.image.src}
                        alt={t(p.image.alt, locale)}
                        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                        className="transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="space-y-1 p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h4 className="font-site-display text-xl">{t(p.name, locale)}</h4>
                      {p.price !== undefined && (
                        <span className="shrink-0 tabular-nums">{formatPrice(p.price, locale)}</span>
                      )}
                    </div>
                    {t(p.description, locale) && <p className="text-sm text-site-muted">{t(p.description, locale)}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Gallery({ content, locale }: SectionProps) {
  const d = dict(locale);
  const images = content.gallery;
  if (!images.length) return null;
  // 1 image: wide band. 2: side by side. 3+: a large lead image with a column of smaller ones.
  const mosaic = images.length >= 3;
  return (
    <section aria-label={d.galleryTitle} className="mx-auto max-w-6xl px-5 pb-16 @3xl:pb-24">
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
    </section>
  );
}

function HoursAndPlace({ content, locale }: SectionProps) {
  const d = dict(locale);
  const { phone, whatsapp, email } = content.contact;
  return (
    <section className="border-t border-site-line bg-site-surface">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-16 @3xl:grid-cols-2 @3xl:py-24">
        <div>
          <SectionTitle id="hours">{d.hoursTitle}</SectionTitle>
          <div className="mt-8">
            <HoursTable hours={content.hours} locale={locale} />
          </div>
        </div>
        <div>
          <SectionTitle id="where">{d.whereTitle}</SectionTitle>
          <address className="mt-8 space-y-1 text-lg not-italic">
            <p>{content.address.street}</p>
            <p>
              {content.address.postalCode} {content.address.city} ({content.address.province})
            </p>
          </address>
          <ul className="mt-6 space-y-2">
            {phone && (
              <li>
                <a
                  className="underline decoration-site-line underline-offset-4 hover:decoration-site-ink"
                  href={telHref(phone)}
                >
                  {phone}
                </a>
              </li>
            )}
            {whatsapp && (
              <li>
                <a
                  className="underline decoration-site-line underline-offset-4 hover:decoration-site-ink"
                  href={whatsappHref(whatsapp)}
                  rel="noopener"
                >
                  {d.whatsapp} {whatsapp}
                </a>
              </li>
            )}
            {email && (
              <li>
                <a
                  className="underline decoration-site-line underline-offset-4 hover:decoration-site-ink"
                  href={`mailto:${email}`}
                >
                  {email}
                </a>
              </li>
            )}
          </ul>
          <a
            href={mapsUrl(content)}
            rel="noopener"
            className="mt-8 inline-block rounded-site bg-site-ink px-5 py-3 font-semibold text-site-bg transition-opacity hover:opacity-90"
          >
            {d.directions} →
          </a>
        </div>
      </div>
    </section>
  );
}

/** Thumb-reachable actions on small screens. */
function MobileActionBar({ content, locale }: SectionProps) {
  const d = dict(locale);
  const { phone, whatsapp, bookingUrl } = content.contact;
  const actions = [
    phone && { href: telHref(phone), label: d.call },
    whatsapp && { href: whatsappHref(whatsapp), label: d.whatsapp },
    bookingUrl && { href: bookingUrl, label: d.book },
    { href: mapsUrl(content), label: d.directions },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <nav
      aria-label={d.call}
      className="sticky bottom-0 z-30 grid border-t border-site-line bg-site-bg/95 backdrop-blur @xl:hidden"
      style={{ gridTemplateColumns: `repeat(${actions.length}, minmax(0, 1fr))` }}
    >
      {actions.map((a) => (
        <a key={a.label} href={a.href} className="px-2 py-3.5 text-center text-sm font-semibold">
          {a.label}
        </a>
      ))}
    </nav>
  );
}
