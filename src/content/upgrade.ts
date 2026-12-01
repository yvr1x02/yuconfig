import { CONTENT_VERSION, type Block, type SiteContentInput } from "./schema";

/**
 * Upgrades stored content from older schema versions. v1 had a fixed layout
 * and four themes; v2 is a list of blocks with an independent style.
 * Unknown shapes are returned unchanged and rejected later by validation.
 */
export function upgradeContent(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const data = raw as Record<string, unknown>;
  if (data.version === CONTENT_VERSION) return raw;
  if (data.version === undefined && typeof data.theme === "string") return upgradeV1(data as unknown as V1);
  return raw;
}

type Localized = { it: string; en?: string };
type V1 = {
  sector: "restaurant" | "shop";
  theme: "trattoria" | "notte" | "mercato" | "atelier";
  name: string;
  tagline: Localized;
  about: Localized;
  locales?: ("it" | "en")[];
  address: SiteContentInput["address"];
  contact: SiteContentInput["contact"];
  hours: SiteContentInput["hours"];
  closures?: SiteContentInput["closures"];
  hero: { src: string; alt: Localized };
  gallery?: { src: string; alt: Localized }[];
  cuisine?: string[];
  priceRange?: SiteContentInput["priceRange"];
  menu?: Extract<Block, { type: "menu" }>["categories"];
  categories?: Extract<Block, { type: "products" }>["categories"];
};

const THEME_TO_STYLE = {
  trattoria: { style: { palette: "terracotta", fonts: "classico", shape: "soft", density: "airy" }, hero: "split" },
  notte: { style: { palette: "notte", fonts: "notturno", shape: "square", density: "airy" }, hero: "full" },
  mercato: { style: { palette: "salvia", fonts: "moderno", shape: "round", density: "airy" }, hero: "split" },
  atelier: {
    style: { palette: "inchiostro", fonts: "editoriale", shape: "square", density: "airy" },
    hero: "editorial",
  },
} as const;

export function upgradeV1(v1: V1): SiteContentInput {
  const preset = THEME_TO_STYLE[v1.theme] ?? THEME_TO_STYLE.trattoria;
  const blocks: SiteContentInput["blocks"] = [
    { id: "apertura", type: "hero", variant: preset.hero, tagline: v1.tagline, image: v1.hero },
    { id: "chi-siamo", type: "about", variant: "columns", text: v1.about },
    v1.sector === "restaurant"
      ? { id: "menu", type: "menu", variant: "columns", categories: v1.menu ?? [] }
      : { id: "prodotti", type: "products", variant: "grid", categories: v1.categories ?? [] },
  ];
  if (v1.gallery?.length) blocks.push({ id: "galleria", type: "gallery", variant: "mosaic", images: v1.gallery });
  blocks.push({ id: "orari", type: "info", variant: "split" });

  return {
    version: CONTENT_VERSION,
    sector: v1.sector,
    name: v1.name,
    style: { ...preset.style },
    locales: v1.locales ?? ["it", "en"],
    address: v1.address,
    contact: v1.contact,
    hours: v1.hours,
    closures: v1.closures ?? [],
    cuisine: v1.cuisine ?? [],
    priceRange: v1.priceRange,
    blocks,
  };
}
