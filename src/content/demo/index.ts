import { siteContentSchema, type SiteContent } from "../schema";
import { granaio } from "./granaio";
import { lume } from "./lume";
import { mulino } from "./mulino";
import { ottobre } from "./ottobre";

/** Invented businesses that showcase every sector and theme. */
export const DEMO_SITES: { slug: string; content: SiteContent }[] = [
  { slug: "mulino-vecchio", content: siteContentSchema.parse(mulino) },
  { slug: "lume", content: siteContentSchema.parse(lume) },
  { slug: "ottobre", content: siteContentSchema.parse(ottobre) },
  { slug: "granaio", content: siteContentSchema.parse(granaio) },
];

export const DEMO_SLUGS = DEMO_SITES.map((d) => d.slug);

/** Starting point for the configurator, one per sector. */
export const SECTOR_STARTERS = {
  restaurant: DEMO_SITES[0].content,
  shop: DEMO_SITES[2].content,
} as const;
