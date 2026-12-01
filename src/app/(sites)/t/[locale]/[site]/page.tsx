import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteView } from "@/components/site/site-view";
import { DEMO_SLUGS } from "@/content/demo";
import { LOCALES, t, type Locale } from "@/content/schema";
import { buildJsonLd, jsonLdScript } from "@/content/seo";
import { THEMES_BY_ID } from "@/content/themes";
import { env } from "@/lib/env";
import { getPublicSite, getPublishedSites } from "@/lib/sites-cache";
import { publicSiteUrl } from "@/lib/urls";

type Props = PageProps<"/t/[locale]/[site]">;

const asLocale = (value: string): Locale => ((LOCALES as readonly string[]).includes(value) ? (value as Locale) : "it");

/** Known sites are prerendered; new ones are rendered on first visit and then cached. */
export async function generateStaticParams() {
  // Local PGlite allows a single process: without a real database, prerender just the demos.
  if (!process.env.DATABASE_URL) return DEMO_SLUGS.map((site) => ({ site }));
  const sites = await getPublishedSites();
  return sites.map((s) => ({ site: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site: key, locale: rawLocale } = await params;
  const site = await getPublicSite(key);
  if (!site) return { title: "Pagina non trovata", robots: { index: false } };
  const locale = asLocale(rawLocale);
  const { content } = site;
  const description = t(content.tagline, locale);
  const url = publicSiteUrl(site, locale);
  const initial = content.name.replace(/^(trattoria|ristorante|osteria|forno|bottega|enoteca)\s+/i, "").charAt(0);
  const accent = THEMES_BY_ID[content.theme].colors.accent;
  const icon = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${accent}"/><text x="32" y="44" font-family="Georgia,serif" font-size="38" text-anchor="middle" fill="#fff">${initial.toUpperCase()}</text></svg>`,
  )}`;

  return {
    title: `${content.name} — ${content.address.city}`,
    description,
    alternates: {
      canonical: url,
      languages: content.locales.includes("en")
        ? { it: publicSiteUrl(site, "it"), en: publicSiteUrl(site, "en") }
        : undefined,
    },
    openGraph: {
      title: content.name,
      description,
      url,
      siteName: content.name,
      locale: locale === "en" ? "en_GB" : "it_IT",
      type: "website",
      images: content.hero.src.endsWith(".svg") ? undefined : [{ url: content.hero.src }],
    },
    icons: { icon },
    // Demo businesses are invented: keep them out of search results.
    robots: site.isDemo ? { index: false, follow: true } : undefined,
  };
}

export default function SitePage(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-dvh" aria-busy />}>
      <Site {...props} />
    </Suspense>
  );
}

async function Site({ params }: Props) {
  const { site: key, locale: rawLocale } = await params;
  const site = await getPublicSite(key);
  if (!site) notFound();
  const locale = asLocale(rawLocale);
  if (!site.content.locales.includes(locale)) notFound();

  const jsonLd = buildJsonLd(site.content, publicSiteUrl(site, locale), locale);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <SiteView content={site.content} locale={locale} isDemo={site.isDemo} platformUrl={env.appUrl()} />
    </>
  );
}
