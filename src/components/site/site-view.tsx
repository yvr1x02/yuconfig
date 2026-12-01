import type { ComponentType } from "react";
import { dict, telHref, whatsappHref } from "@/content/i18n";
import { t, type Block, type BlockType, type Locale, type SiteContent } from "@/content/schema";
import { NAV_BLOCKS, SECTORS_BY_ID } from "@/content/sectors";
import { mapsUrl } from "@/content/seo";
import { styleVars } from "@/content/style";
import { MenuBlock, ProductsBlock, ServicesBlock } from "./blocks/catalog";
import { HeroBlock } from "./blocks/hero";
import { GalleryBlock, InfoBlock } from "./blocks/media";
import { blockTitle, type BlockProps } from "./blocks/shared";
import { AboutBlock, BannerBlock, QuoteBlock, TextBlock } from "./blocks/text";
import { ClosureNotice } from "./closure-notice";
import { LanguageSwitch } from "./language-switch";
import { SectionNav } from "./section-nav";
import { SiteImage } from "./site-image";

const BLOCKS: { [T in BlockType]: ComponentType<BlockProps<Extract<Block, { type: T }>>> } = {
  hero: HeroBlock,
  about: AboutBlock,
  menu: MenuBlock,
  products: ProductsBlock,
  services: ServicesBlock,
  gallery: GalleryBlock,
  info: InfoBlock,
  text: TextBlock,
  quote: QuoteBlock,
  banner: BannerBlock,
};

/** Blocks that draw their own full-width background and don't take part in the alternation. */
const OWN_BACKGROUND = new Set<BlockType>(["hero", "banner"]);

export type BlockAction = "up" | "down" | "duplicate" | "hide" | "delete" | "add-below";

export type EditorHooks = {
  selectedId?: string;
  hoveredId?: string;
  onSelect: (id: string) => void;
  onAction?: (id: string, action: BlockAction) => void;
};

export type SiteViewProps = {
  content: SiteContent;
  locale: Locale;
  /** Demo sites show a notice that the business is invented. */
  isDemo?: boolean;
  /** Platform URL for the "made with" credit. */
  platformUrl?: string;
  /** Configurator preview: switch language in place instead of navigating. */
  onLocaleChange?: (locale: Locale) => void;
  /** Configurator preview: click a section to select it. */
  editor?: EditorHooks;
  /** Public paths of each language, used until the browser knows the real address. */
  languagePaths?: Record<Locale, string>;
};

/**
 * The public website of a business: header, the list of blocks, footer.
 * Pure presentational component: it renders the same on the server (live
 * sites) and in the browser (configurator preview). Layout uses container
 * queries, so the preview frame shows the real mobile layout without an iframe.
 */
export function SiteView({
  content,
  locale,
  isDemo,
  platformUrl,
  onLocaleChange,
  editor,
  languagePaths,
}: SiteViewProps) {
  const d = dict(locale);
  const bilingual = content.locales.includes("en");
  const visible = content.blocks.filter((b) => !b.hidden);
  const nav = visible
    .filter((b) => NAV_BLOCKS.includes(b.type))
    .map((b) => ({ href: `#${b.id}`, label: blockTitle(b, content, locale) || t(b.title, locale) }))
    .filter((item) => item.label)
    .slice(0, 5);

  // Sticky bars misbehave inside the scaled preview frame: keep them in the flow there.
  const inPreview = Boolean(editor || onLocaleChange);
  let alternate = 0;

  return (
    <div
      style={styleVars(content.style)}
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

      <header
        className={`${inPreview ? "relative" : "sticky top-0"} z-30 border-b border-site-line bg-site-bg/90 backdrop-blur`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <a href="#main" className="flex min-w-0 items-center gap-3">
            {content.logo && (
              <span className="relative size-9 shrink-0 overflow-hidden rounded-site">
                <SiteImage src={content.logo.src} alt="" sizes="36px" />
              </span>
            )}
            <span className="truncate font-site-display text-xl leading-tight @3xl:text-2xl">{content.name}</span>
          </a>
          {nav.length > 0 && <SectionNav items={nav} label={d.navLabel} variant="inline" />}
          <div className="flex shrink-0 items-center gap-3">
            {bilingual && (
              <LanguageSwitch locale={locale} onChange={onLocaleChange} label={d.language} fallback={languagePaths} />
            )}
            {content.contact.phone && (
              <a
                href={telHref(content.contact.phone)}
                className="hidden rounded-site-button bg-site-accent px-4 py-2 text-sm font-semibold text-site-accent-ink @xl:inline-block"
              >
                {d.call}
              </a>
            )}
          </div>
        </div>
        {nav.length > 1 && <SectionNav items={nav} label={d.navLabel} variant="row" />}
      </header>

      <main id="main">
        {visible.map((block) => {
          const tone = OWN_BACKGROUND.has(block.type) ? "bg" : alternate++ % 2 === 1 ? "surface" : "bg";
          const Component = BLOCKS[block.type] as ComponentType<BlockProps>;
          const rendered = <Component block={block} content={content} locale={locale} tone={tone} />;
          if (!editor) return <div key={block.id}>{rendered}</div>;
          const index = content.blocks.indexOf(block);
          return (
            <EditableBlock
              key={block.id}
              id={block.id}
              editor={editor}
              first={index === 0}
              last={index === content.blocks.length - 1}
            >
              {rendered}
            </EditableBlock>
          );
        })}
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

      <MobileActionBar content={content} locale={locale} sticky={!inPreview} />
    </div>
  );
}

/** Thumb-reachable actions on small screens. */
function MobileActionBar({ content, locale, sticky }: { content: SiteContent; locale: Locale; sticky: boolean }) {
  const d = dict(locale);
  const { phone, whatsapp, bookingUrl } = content.contact;
  const actions = [
    phone && { href: telHref(phone), label: d.call },
    whatsapp && { href: whatsappHref(whatsapp), label: d.whatsapp },
    bookingUrl && { href: bookingUrl, label: SECTORS_BY_ID[content.sector].booking[locale] },
    { href: mapsUrl(content), label: d.directions },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <nav
      aria-label={d.call}
      className={`${sticky ? "sticky bottom-0" : ""} z-30 grid border-t border-site-line bg-site-bg/95 backdrop-blur @xl:hidden`}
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

/**
 * Configurator wrapper: clicking selects the section instead of following its
 * links; the selected section gets a small toolbar for the common actions.
 */
function EditableBlock({
  id,
  editor,
  first,
  last,
  children,
}: {
  id: string;
  editor: EditorHooks;
  first: boolean;
  last: boolean;
  children: React.ReactNode;
}) {
  const selected = editor.selectedId === id;
  const hovered = editor.hoveredId === id;
  const act = (action: BlockAction) => editor.onAction?.(id, action);
  const tool =
    "rounded-md px-2.5 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-white/15 disabled:opacity-35 disabled:hover:bg-transparent";
  return (
    <div
      data-block={id}
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest("[data-editor-ui]")) return;
        e.preventDefault();
        e.stopPropagation();
        editor.onSelect(id);
      }}
      className={`relative cursor-pointer outline-3 outline-offset-[-3px] transition-[outline-color] ${
        selected
          ? "outline-[#2563eb]"
          : hovered
            ? "outline-[#2563eb]/50"
            : "outline-transparent hover:outline-[#2563eb]/40"
      }`}
    >
      {children}
      {selected && editor.onAction && (
        <div
          data-editor-ui
          role="toolbar"
          aria-label="Azioni sulla sezione"
          className="absolute top-3 right-3 z-40 flex items-center gap-0.5 rounded-lg bg-[#1d4ed8] p-1 font-sans shadow-lg"
        >
          <button type="button" className={tool} disabled={first} onClick={() => act("up")} aria-label="Sposta su">
            ↑
          </button>
          <button type="button" className={tool} disabled={last} onClick={() => act("down")} aria-label="Sposta giù">
            ↓
          </button>
          <button type="button" className={tool} onClick={() => act("duplicate")}>
            Duplica
          </button>
          <button type="button" className={tool} onClick={() => act("hide")}>
            Nascondi
          </button>
          <button type="button" className={tool} onClick={() => act("delete")}>
            Elimina
          </button>
        </div>
      )}
      {selected && editor.onAction && (
        <div data-editor-ui className="absolute bottom-0 left-1/2 z-40 -translate-x-1/2 translate-y-1/2">
          <button
            type="button"
            onClick={() => act("add-below")}
            className="rounded-full bg-[#1d4ed8] px-4 py-1.5 font-sans text-[13px] font-medium text-white shadow-lg hover:bg-[#1e40af]"
          >
            + Aggiungi sezione qui sotto
          </button>
        </div>
      )}
    </div>
  );
}
