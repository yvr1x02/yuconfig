import { dict, formatDuration, formatPrice } from "@/content/i18n";
import { t, type BlockOf, type Locale, type MenuItem, type Product, type Service } from "@/content/schema";
import { SiteImage } from "../site-image";
import { blockTitle, Section, SectionTitle, type BlockProps } from "./shared";

function CategoryNav({
  blockId,
  categories,
  locale,
  label,
}: {
  blockId: string;
  categories: { id: string; name: { it: string; en?: string } }[];
  locale: Locale;
  label: string;
}) {
  if (categories.length < 2) return null;
  return (
    <nav aria-label={label} className="mt-6 flex gap-2 overflow-x-auto pb-2">
      {categories.map((c) => (
        <a
          key={c.id}
          href={`#${blockId}-${c.id}`}
          className="shrink-0 rounded-site-button border border-site-line px-4 py-1.5 text-sm transition-colors hover:border-site-ink"
        >
          {t(c.name, locale)}
        </a>
      ))}
    </nav>
  );
}

function CategoryTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h3
      id={id}
      className="scroll-mt-24 border-b border-site-ink pb-2 text-sm font-semibold tracking-[0.18em] uppercase"
    >
      {children}
    </h3>
  );
}

function ItemMeta({ item, locale }: { item: MenuItem; locale: Locale }) {
  const d = dict(locale);
  if (!item.tags.length && !item.allergens.length) return null;
  return (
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
  );
}

const priceLabel = (price: number | undefined, locale: Locale) =>
  price !== undefined ? formatPrice(price, locale) : dict(locale).priceOnRequest;

export function MenuBlock({ block, content, locale, tone }: BlockProps<BlockOf<"menu">>) {
  const title = blockTitle(block, content, locale);
  const note = t(block.note, locale);

  const list = (item: MenuItem) => (
    <li key={item.id} className="py-4">
      <div className="flex items-baseline gap-3">
        <span className="font-site-display text-xl">{t(item.name, locale)}</span>
        <span aria-hidden className="flex-1 border-b border-dotted border-site-line" />
        <span className="tabular-nums">{priceLabel(item.price, locale)}</span>
      </div>
      {t(item.description, locale) && <p className="mt-1 text-site-muted">{t(item.description, locale)}</p>}
      <ItemMeta item={item} locale={locale} />
    </li>
  );

  return (
    <Section block={block} tone={tone}>
      <SectionTitle block={block}>{title}</SectionTitle>
      <CategoryNav blockId={block.id} categories={block.categories} locale={locale} label={title} />
      {block.variant === "cards" ? (
        <div className="mt-10 space-y-12">
          {block.categories.map((category) => (
            <div key={category.id}>
              <CategoryTitle id={`${block.id}-${category.id}`}>{t(category.name, locale)}</CategoryTitle>
              <ul className="mt-5 grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
                {category.items.map((item) => (
                  <li key={item.id} className="flex flex-col rounded-site border border-site-line bg-site-surface p-5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-site-display text-xl leading-snug">{t(item.name, locale)}</span>
                      <span className="shrink-0 rounded-site-button bg-site-accent px-2.5 py-0.5 text-sm font-semibold text-site-accent-ink tabular-nums">
                        {priceLabel(item.price, locale)}
                      </span>
                    </div>
                    {t(item.description, locale) && (
                      <p className="mt-2 text-sm text-site-muted">{t(item.description, locale)}</p>
                    )}
                    <ItemMeta item={item} locale={locale} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <div
          className={`mt-10 grid gap-x-16 gap-y-12 ${block.variant === "columns" ? "@3xl:grid-cols-2" : "max-w-3xl"}`}
        >
          {block.categories.map((category) => (
            <div key={category.id}>
              <CategoryTitle id={`${block.id}-${category.id}`}>{t(category.name, locale)}</CategoryTitle>
              <ul className="divide-y divide-site-line">{category.items.map(list)}</ul>
            </div>
          ))}
        </div>
      )}
      {note && <p className="mt-10 text-sm text-site-muted">{note}</p>}
    </Section>
  );
}

function ProductCard({ p, locale, large = false }: { p: Product; locale: Locale; large?: boolean }) {
  return (
    <li
      className={`group flex flex-col overflow-hidden rounded-site border border-site-line bg-site-surface ${large ? "@3xl:col-span-2 @3xl:row-span-2" : ""}`}
    >
      {p.image && (
        <div
          className={`relative overflow-hidden bg-site-line ${large ? "aspect-[4/3] @3xl:aspect-auto @3xl:flex-1" : "aspect-[4/3]"}`}
        >
          <SiteImage
            src={p.image.src}
            alt={t(p.image.alt, locale)}
            sizes={
              large ? "(min-width: 1024px) 740px, 100vw" : "(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
            }
            className="transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="space-y-1 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h4 className={`font-site-display ${large ? "text-2xl" : "text-xl"}`}>{t(p.name, locale)}</h4>
          {p.price !== undefined && <span className="shrink-0 tabular-nums">{formatPrice(p.price, locale)}</span>}
        </div>
        {t(p.description, locale) && <p className="text-sm text-site-muted">{t(p.description, locale)}</p>}
      </div>
    </li>
  );
}

export function ProductsBlock({ block, content, locale, tone }: BlockProps<BlockOf<"products">>) {
  const title = blockTitle(block, content, locale);
  const showCategoryNames = block.categories.length > 1;

  return (
    <Section block={block} tone={tone}>
      <SectionTitle block={block}>{title}</SectionTitle>
      <div className="mt-10 space-y-14">
        {block.categories.map((category, ci) => (
          <div key={category.id} id={`${block.id}-${category.id}`}>
            {showCategoryNames && (
              <h3 className="text-sm font-semibold tracking-[0.18em] text-site-muted uppercase">
                {t(category.name, locale)}
              </h3>
            )}
            {block.variant === "list" ? (
              <ul className="mt-5 divide-y divide-site-line border-y border-site-line">
                {category.products.map((p) => (
                  <li key={p.id} className="flex items-center gap-5 py-4">
                    {p.image && (
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-site bg-site-line @3xl:size-24">
                        <SiteImage src={p.image.src} alt={t(p.image.alt, locale)} sizes="96px" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h4 className="font-site-display text-xl">{t(p.name, locale)}</h4>
                      {t(p.description, locale) && (
                        <p className="text-sm text-site-muted">{t(p.description, locale)}</p>
                      )}
                    </div>
                    {p.price !== undefined && (
                      <span className="shrink-0 text-lg tabular-nums">{formatPrice(p.price, locale)}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="mt-5 grid gap-6 @xl:grid-cols-2 @4xl:grid-cols-3">
                {category.products.map((p, i) => (
                  <ProductCard
                    key={p.id}
                    p={p}
                    locale={locale}
                    large={block.variant === "featured" && ci === 0 && i === 0}
                  />
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

function servicePrice(s: Service, locale: Locale) {
  if (s.price === undefined) return dict(locale).priceOnRequest;
  return `${s.priceFrom ? `${dict(locale).from} ` : ""}${formatPrice(s.price, locale)}`;
}

export function ServicesBlock({ block, content, locale, tone }: BlockProps<BlockOf<"services">>) {
  const title = blockTitle(block, content, locale);
  const note = t(block.note, locale);
  const showCategoryNames = block.categories.length > 1;

  return (
    <Section block={block} tone={tone}>
      <SectionTitle block={block}>{title}</SectionTitle>
      <div className="mt-10 space-y-12">
        {block.categories.map((category) => (
          <div key={category.id}>
            {showCategoryNames && (
              <CategoryTitle id={`${block.id}-${category.id}`}>{t(category.name, locale)}</CategoryTitle>
            )}
            {block.variant === "cards" ? (
              <ul className="mt-5 grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
                {category.services.map((s) => (
                  <li
                    key={s.id}
                    className="flex flex-col justify-between gap-4 rounded-site border border-site-line bg-site-surface p-6"
                  >
                    <div>
                      <h4 className="font-site-display text-2xl">{t(s.name, locale)}</h4>
                      {t(s.description, locale) && (
                        <p className="mt-2 text-sm text-site-muted">{t(s.description, locale)}</p>
                      )}
                    </div>
                    <p className="flex items-baseline justify-between border-t border-site-line pt-3 text-sm">
                      <span className="text-site-muted">
                        {s.durationMinutes ? formatDuration(s.durationMinutes) : ""}
                      </span>
                      <span className="text-lg font-semibold tabular-nums">{servicePrice(s, locale)}</span>
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="max-w-3xl divide-y divide-site-line">
                {category.services.map((s) => (
                  <li key={s.id} className="py-4">
                    <div className="flex items-baseline gap-3">
                      <span className="font-site-display text-xl">{t(s.name, locale)}</span>
                      {s.durationMinutes && (
                        <span className="text-sm text-site-muted">{formatDuration(s.durationMinutes)}</span>
                      )}
                      <span aria-hidden className="flex-1 border-b border-dotted border-site-line" />
                      <span className="tabular-nums">{servicePrice(s, locale)}</span>
                    </div>
                    {t(s.description, locale) && <p className="mt-1 text-site-muted">{t(s.description, locale)}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      {note && <p className="mt-10 text-sm text-site-muted">{note}</p>}
    </Section>
  );
}
