import { z } from "zod";

/**
 * Single content schema shared by the site templates, the public configurator
 * and the client panel. Everything a business can change lives here; routing
 * data (slug, custom domain) lives in the database row, not in the content.
 */

export const LOCALES = ["it", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "it";

export const SECTORS = ["restaurant", "shop"] as const;
export type Sector = (typeof SECTORS)[number];

export const THEMES = ["trattoria", "notte", "mercato", "atelier"] as const;
export type ThemeId = (typeof THEMES)[number];

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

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

export const menuItemSchema = z.object({
  id: z.string().min(1).max(64),
  name: localizedText(120),
  description: optionalLocalizedText(400).optional(),
  price,
  allergens: z.array(z.enum(ALLERGENS)).default([]),
  tags: z.array(z.enum(["vegetarian", "vegan", "spicy", "signature"])).default([]),
});
export type MenuItem = z.infer<typeof menuItemSchema>;

export const menuCategorySchema = z.object({
  id: z.string().min(1).max(64),
  name: localizedText(80),
  items: z.array(menuItemSchema).max(60),
});
export type MenuCategory = z.infer<typeof menuCategorySchema>;

export const productSchema = z.object({
  id: z.string().min(1).max(64),
  name: localizedText(120),
  description: optionalLocalizedText(400).optional(),
  price,
  image: imageSchema.optional(),
});
export type Product = z.infer<typeof productSchema>;

export const productCategorySchema = z.object({
  id: z.string().min(1).max(64),
  name: localizedText(80),
  products: z.array(productSchema).max(40),
});
export type ProductCategory = z.infer<typeof productCategorySchema>;

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ]{6,20}$/, "Numero di telefono non valido");

export const contactSchema = z.object({
  phone: phone.optional(),
  whatsapp: phone.optional(),
  email: z.email("Email non valida").optional(),
  bookingUrl: z.url().optional(),
  instagram: z.url().optional(),
  facebook: z.url().optional(),
});

export const addressSchema = z.object({
  street: z.string().trim().min(1).max(120),
  city: z.string().trim().min(1).max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, "CAP non valido"),
  province: z.string().trim().length(2).toUpperCase(),
  country: z.literal("IT").default("IT"),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
});

const base = {
  theme: z.enum(THEMES),
  name: z.string().trim().min(1).max(80),
  tagline: localizedText(140),
  about: localizedText(1500),
  locales: z.array(z.enum(LOCALES)).min(1).default(["it", "en"]),
  address: addressSchema,
  contact: contactSchema,
  hours: weeklyHoursSchema,
  closures: z.array(closureSchema).max(30).default([]),
  hero: imageSchema,
  gallery: z.array(imageSchema).max(12).default([]),
};

export const restaurantContentSchema = z.object({
  sector: z.literal("restaurant"),
  ...base,
  cuisine: z.array(z.string().trim().min(1).max(40)).max(5).default([]),
  priceRange: z.enum(["€", "€€", "€€€", "€€€€"]).optional(),
  menu: z.array(menuCategorySchema).max(15),
});

export const shopContentSchema = z.object({
  sector: z.literal("shop"),
  ...base,
  categories: z.array(productCategorySchema).max(10),
});

export const siteContentSchema = z.discriminatedUnion("sector", [restaurantContentSchema, shopContentSchema]);

export type RestaurantContent = z.infer<typeof restaurantContentSchema>;
export type ShopContent = z.infer<typeof shopContentSchema>;
export type SiteContent = z.infer<typeof siteContentSchema>;
/** Shape accepted before defaults are applied (e.g. JSON from the configurator). */
export type SiteContentInput = z.input<typeof siteContentSchema>;

export const slugSchema = z
  .string()
  .trim()
  .min(3)
  .max(48)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Solo minuscole, numeri e trattini");

/** Hostnames that must never become a site slug (they collide with the platform). */
export const RESERVED_SLUGS = new Set(["www", "app", "admin", "api", "crea", "demo", "mail"]);

/** Pick the text for a locale, falling back to Italian. */
export function t(text: { it?: string; en?: string } | undefined, locale: Locale): string {
  if (!text) return "";
  return (locale === "en" ? text.en : text.it)?.trim() || text.it?.trim() || "";
}
