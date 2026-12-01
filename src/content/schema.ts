import { z } from "zod";

/**
 * Content schema (v2). A site is business data (address, contacts, hours…),
 * a style (palette, fonts, shape, density) and an ordered list of blocks.
 * The same schema is shared by the templates, the configurator and the panel.
 */

export const CONTENT_VERSION = 2;

export const LOCALES = ["it", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "it";

export const SECTORS = ["restaurant", "bar", "shop", "beauty", "bnb", "craft"] as const;
export type Sector = (typeof SECTORS)[number];

export const PALETTES = [
  "terracotta",
  "notte",
  "salvia",
  "inchiostro",
  "pesca",
  "oliva",
  "ardesia",
  "lavanda",
] as const;
export type PaletteId = (typeof PALETTES)[number];

export const FONT_PAIRS = [
  "classico",
  "elegante",
  "notturno",
  "moderno",
  "editoriale",
  "geometrico",
  "teatrale",
  "rustico",
] as const;
export type FontPairId = (typeof FONT_PAIRS)[number];

export const SHAPES = ["square", "soft", "round"] as const;
export const DENSITIES = ["airy", "compact"] as const;

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

/* ───────────────────────── Primitives ───────────────────────── */

/** Italian is required, English is optional and falls back to Italian. */
export const localizedText = (max = 2000) =>
  z.object({
    it: z.string().trim().min(1, "Testo italiano obbligatorio").max(max),
    en: z.string().trim().max(max).optional(),
  });
export type LocalizedText = z.infer<ReturnType<typeof localizedText>>;

export const optionalLocalizedText = (max = 2000) =>
  z.object({
    it: z.string().trim().max(max).optional(),
    en: z.string().trim().max(max).optional(),
  });
export type OptionalLocalizedText = z.infer<ReturnType<typeof optionalLocalizedText>>;

const time = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Formato orario HH:MM")
  .or(z.literal("24:00"));

/** A time range. `to` earlier than `from` means the range crosses midnight. */
export const timeRangeSchema = z
  .object({ from: time, to: time })
  .refine((r) => r.from !== r.to, { message: "Inizio e fine coincidono" });
export type TimeRange = z.infer<typeof timeRangeSchema>;

export const weeklyHoursSchema = z.object(
  Object.fromEntries(WEEKDAYS.map((d) => [d, z.array(timeRangeSchema).max(4)])) as Record<
    Weekday,
    z.ZodArray<typeof timeRangeSchema>
  >,
);
export type WeeklyHours = z.infer<typeof weeklyHoursSchema>;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data AAAA-MM-GG");

/** Special closure (holidays, renovation...). Inclusive date range. */
export const closureSchema = z
  .object({
    id: z.string().min(1).max(64),
    from: isoDate,
    to: isoDate,
    note: optionalLocalizedText(200).optional(),
  })
  .refine((c) => c.from <= c.to, { message: "La chiusura finisce prima di iniziare" });
export type Closure = z.infer<typeof closureSchema>;

export const imageSchema = z.object({
  src: z
    .string()
    .min(1)
    .max(1000)
    .refine((s) => s.startsWith("/") || s.startsWith("https://"), "Immagine non valida"),
  alt: localizedText(200),
});
export type SiteImage = z.infer<typeof imageSchema>;

export const ALLERGENS = [
  "gluten",
  "crustaceans",
  "eggs",
  "fish",
  "peanuts",
  "soy",
  "milk",
  "nuts",
  "celery",
  "mustard",
  "sesame",
  "sulphites",
  "lupin",
  "molluscs",
] as const;
export type Allergen = (typeof ALLERGENS)[number];

const price = z.number().nonnegative().max(100000).multipleOf(0.01).optional();
const id = z.string().min(1).max(64);

export const menuItemSchema = z.object({
  id,
  name: localizedText(120),
  description: optionalLocalizedText(400).optional(),
  price,
  allergens: z.array(z.enum(ALLERGENS)).default([]),
  tags: z.array(z.enum(["vegetarian", "vegan", "spicy", "signature"])).default([]),
});
export type MenuItem = z.infer<typeof menuItemSchema>;

export const menuCategorySchema = z.object({
  id,
  name: localizedText(80),
  items: z.array(menuItemSchema).max(60),
});
export type MenuCategory = z.infer<typeof menuCategorySchema>;

export const productSchema = z.object({
  id,
  name: localizedText(120),
  description: optionalLocalizedText(400).optional(),
  price,
  image: imageSchema.optional(),
});
export type Product = z.infer<typeof productSchema>;

export const productCategorySchema = z.object({
  id,
  name: localizedText(80),
  products: z.array(productSchema).max(40),
});
export type ProductCategory = z.infer<typeof productCategorySchema>;

export const serviceSchema = z.object({
  id,
  name: localizedText(120),
  description: optionalLocalizedText(400).optional(),
  price,
  /** Show "da 25 €" instead of "25 €" */
  priceFrom: z.boolean().default(false),
  durationMinutes: z.number().int().positive().max(1440).optional(),
});
export type Service = z.infer<typeof serviceSchema>;

export const serviceCategorySchema = z.object({
  id,
  name: localizedText(80),
  services: z.array(serviceSchema).max(40),
});
export type ServiceCategory = z.infer<typeof serviceCategorySchema>;

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ]{6,20}$/, "Numero di telefono non valido");

export const contactSchema = z.object({
  phone: phone.optional(),
  whatsapp: phone.optional(),
  email: z.email("Email non valida").optional(),
  bookingUrl: z.url("Link non valido").optional(),
  instagram: z.url("Link non valido").optional(),
  facebook: z.url("Link non valido").optional(),
});

export const addressSchema = z.object({
  street: z.string().trim().min(1, "Indirizzo obbligatorio").max(120),
  city: z.string().trim().min(1, "Città obbligatoria").max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, "CAP non valido"),
  province: z.string().trim().length(2, "Due lettere").toUpperCase(),
  country: z.literal("IT").default("IT"),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
});

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Colore non valido");

export const styleSchema = z.object({
  palette: z.enum(PALETTES),
  /** Optional brand colour: replaces the palette's accent (contrast is fixed automatically). */
  accent: hexColor.optional(),
  fonts: z.enum(FONT_PAIRS),
  shape: z.enum(SHAPES).default("soft"),
  density: z.enum(DENSITIES).default("airy"),
});
export type SiteStyle = z.infer<typeof styleSchema>;

/* ───────────────────────── Blocks ───────────────────────── */

const blockBase = {
  id,
  hidden: z.boolean().default(false),
  /** Optional section title; empty = the default title for the sector and language. */
  title: optionalLocalizedText(120).optional(),
};

export const heroBlockSchema = z.object({
  ...blockBase,
  type: z.literal("hero"),
  variant: z.enum(["split", "full", "centered", "editorial"]),
  tagline: localizedText(160),
  image: imageSchema.optional(),
  showStatus: z.boolean().default(true),
});

export const aboutBlockSchema = z.object({
  ...blockBase,
  type: z.literal("about"),
  variant: z.enum(["columns", "centered", "image"]),
  text: localizedText(2000),
  image: imageSchema.optional(),
});

export const menuBlockSchema = z.object({
  ...blockBase,
  type: z.literal("menu"),
  variant: z.enum(["list", "cards", "columns"]),
  note: optionalLocalizedText(300).optional(),
  categories: z.array(menuCategorySchema).max(15),
});

export const productsBlockSchema = z.object({
  ...blockBase,
  type: z.literal("products"),
  variant: z.enum(["grid", "list", "featured"]),
  categories: z.array(productCategorySchema).max(10),
});

export const servicesBlockSchema = z.object({
  ...blockBase,
  type: z.literal("services"),
  variant: z.enum(["list", "cards"]),
  note: optionalLocalizedText(300).optional(),
  categories: z.array(serviceCategorySchema).max(10),
});

export const galleryBlockSchema = z.object({
  ...blockBase,
  type: z.literal("gallery"),
  variant: z.enum(["mosaic", "grid", "strip"]),
  images: z.array(imageSchema).max(16),
});

export const infoBlockSchema = z.object({
  ...blockBase,
  type: z.literal("info"),
  variant: z.enum(["split", "stacked"]),
});

export const textBlockSchema = z.object({
  ...blockBase,
  type: z.literal("text"),
  variant: z.enum(["plain", "highlight"]),
  text: localizedText(3000),
});

export const quoteBlockSchema = z.object({
  ...blockBase,
  type: z.literal("quote"),
  variant: z.enum(["plain", "large"]),
  text: localizedText(600),
  author: z.string().trim().max(80).optional(),
});

export const bannerBlockSchema = z.object({
  ...blockBase,
  type: z.literal("banner"),
  variant: z.enum(["accent", "outline"]),
  text: localizedText(200),
  linkLabel: optionalLocalizedText(40).optional(),
  linkUrl: z.url("Link non valido").optional(),
});

export const blockSchema = z.discriminatedUnion("type", [
  heroBlockSchema,
  aboutBlockSchema,
  menuBlockSchema,
  productsBlockSchema,
  servicesBlockSchema,
  galleryBlockSchema,
  infoBlockSchema,
  textBlockSchema,
  quoteBlockSchema,
  bannerBlockSchema,
]);
export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block["type"];
export type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;

export const BLOCK_TYPES: BlockType[] = [
  "hero",
  "about",
  "menu",
  "products",
  "services",
  "gallery",
  "info",
  "text",
  "quote",
  "banner",
];

/* ───────────────────────── Site ───────────────────────── */

export const siteContentSchema = z
  .object({
    version: z.literal(CONTENT_VERSION),
    sector: z.enum(SECTORS),
    name: z.string().trim().min(1, "Nome obbligatorio").max(80),
    logo: imageSchema.optional(),
    style: styleSchema,
    locales: z.array(z.enum(LOCALES)).min(1).default(["it", "en"]),
    address: addressSchema,
    contact: contactSchema,
    hours: weeklyHoursSchema,
    closures: z.array(closureSchema).max(30).default([]),
    /** Restaurants: cuisine and price range for search engines */
    cuisine: z.array(z.string().trim().min(1).max(40)).max(5).default([]),
    priceRange: z.enum(["€", "€€", "€€€", "€€€€"]).optional(),
    blocks: z.array(blockSchema).min(1, "Serve almeno una sezione").max(30),
  })
  .superRefine((site, ctx) => {
    const seen = new Set<string>();
    site.blocks.forEach((b, i) => {
      if (seen.has(b.id))
        ctx.addIssue({ code: "custom", path: ["blocks", i, "id"], message: "Id di sezione ripetuto" });
      seen.add(b.id);
    });
    if (!site.blocks.some((b) => b.type === "hero")) {
      ctx.addIssue({ code: "custom", path: ["blocks"], message: "Serve una sezione di apertura" });
    }
  });

export type SiteContent = z.infer<typeof siteContentSchema>;
/** Shape accepted before defaults are applied (e.g. JSON from the configurator). */
export type SiteContentInput = z.input<typeof siteContentSchema>;

export const slugSchema = z
  .string()
  .trim()
  .min(3, "Almeno 3 caratteri")
  .max(48)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Solo minuscole, numeri e trattini");

/** Hostnames that must never become a site slug (they collide with the platform). */
export const RESERVED_SLUGS = new Set(["www", "app", "admin", "api", "crea", "demo", "mail"]);

/** Pick the text for a locale, falling back to Italian. */
export function t(text: { it?: string; en?: string } | undefined, locale: Locale): string {
  if (!text) return "";
  return (locale === "en" ? text.en : text.it)?.trim() || text.it?.trim() || "";
}

export const heroOf = (content: Pick<SiteContent, "blocks">) =>
  content.blocks.find((b): b is BlockOf<"hero"> => b.type === "hero");
