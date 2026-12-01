import { env } from "./env";

/**
 * Public URL of a site. With a real ROOT_DOMAIN sites live on subdomains
 * (mulino.yuconfig.it); otherwise on a path of the platform (/s/mulino).
 */
export function publicSiteUrl(site: { slug: string; domain: string | null }, locale: "it" | "en" = "it") {
  const suffix = locale === "en" ? "/en" : "";
  if (site.domain) return `https://${site.domain}${suffix || "/"}`;
  const root = env.rootDomain();
  if (root !== "localhost" && process.env.SUBDOMAINS !== "off") return `https://${site.slug}.${root}${suffix || "/"}`;
  return `${env.appUrl()}/s/${site.slug}${suffix}`;
}
