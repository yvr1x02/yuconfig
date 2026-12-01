import { getPublicSite } from "@/lib/sites-cache";
import { publicSiteUrl } from "@/lib/urls";

/** robots.txt for a site's own host (see proxy.ts). Demo sites are not indexed. */
export async function GET(_request: Request, ctx: RouteContext<"/api/robots/[site]">) {
  const { site: key } = await ctx.params;
  const site = await getPublicSite(key);
  if (!site || site.isDemo)
    return new Response("User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain" } });
  const sitemap = new URL("/sitemap.xml", publicSiteUrl(site)).toString();
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { "Content-Type": "text/plain" },
  });
}
