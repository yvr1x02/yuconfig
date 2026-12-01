import type { Sector, SiteContent } from "../schema";
import { siteContentSchema } from "../schema";
import { ciocca } from "./ciocca";
import { granaio } from "./granaio";
import { legnovivo } from "./legnovivo";
import { lume } from "./lume";
import { mulino } from "./mulino";
import { ottobre } from "./ottobre";
import { rondini } from "./rondini";

/** Invented businesses that showcase sectors, blocks and styles. */
export const DEMO_SITES: { slug: string; content: SiteContent }[] = [
  { slug: "mulino-vecchio", content: siteContentSchema.parse(mulino) },
  { slug: "lume", content: siteContentSchema.parse(lume) },
  { slug: "ottobre", content: siteContentSchema.parse(ottobre) },
  { slug: "granaio", content: siteContentSchema.parse(granaio) },
  { slug: "ciocca", content: siteContentSchema.parse(ciocca) },
  { slug: "casa-delle-rondini", content: siteContentSchema.parse(rondini) },
  { slug: "legno-vivo", content: siteContentSchema.parse(legnovivo) },
];

export const DEMO_SLUGS = DEMO_SITES.map((d) => d.slug);

/** Starting points for the configurator: one demo per sector. */
export const SECTOR_STARTERS: Record<Sector, SiteContent> = {
  restaurant: DEMO_SITES[0].content,
  bar: DEMO_SITES[1].content,
  shop: DEMO_SITES[2].content,
  beauty: DEMO_SITES[4].content,
  bnb: DEMO_SITES[5].content,
  craft: DEMO_SITES[6].content,
};
