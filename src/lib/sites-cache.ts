import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/db";
import { findSiteByKey, listPublishedSites } from "./sites-repo";

export const siteTag = (id: string) => `site:${id}`;
export const SITES_TAG = "sites";

/**
 * Public site lookup, cached until the owner edits the site
 * (the panel calls `updateTag(siteTag(id))` after every save).
 */
export async function getPublicSite(key: string) {
  "use cache";
  cacheLife("days");
  cacheTag(`site-key:${key}`, SITES_TAG);
  const site = await findSiteByKey(await getDb(), decodeURIComponent(key));
  if (site) cacheTag(siteTag(site.id));
  return site;
}

export async function getPublishedSites() {
  "use cache";
  cacheLife("hours");
  cacheTag(SITES_TAG);
  return listPublishedSites(await getDb());
}
