import { getPublicSite } from "@/lib/sites-cache";
import { publicSiteUrl } from "@/lib/urls";

/** Per-site sitemap, served as /sitemap.xml on the site's own host (see proxy.ts). */
export async function GET(_request: Request, ctx: RouteContext<"/api/sitemap/[site]">) {
  const { site: key } = await ctx.params;
  const site = await getPublicSite(key);
  if (!site || site.isDemo) return new Response("Not found", { status: 404 });

  const urls = site.content.locales.map((l) => publicSiteUrl(site, l));
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}
</urlset>`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
}
