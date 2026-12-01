import { RESERVED_SLUGS } from "@/content/schema";

export type Route =
  { kind: "platform" } | { kind: "rewrite"; pathname: string } | { kind: "redirect"; pathname: string };

const PLATFORM_HOSTS = new Set(["localhost", "127.0.0.1"]);

/**
 * Decide what a request is for. Pure function so it can be unit tested;
 * `proxy.ts` only applies the result.
 *
 * - platform host (root domain, www, *.vercel.app, localhost):
 *     /s/<slug>[/en]  → site <slug>
 *     /t/...          → redirect to the public /s/ URL (internal path)
 * - <slug>.<root>     → site <slug>
 * - any other host    → site with that custom domain
 */
export function resolveRoute(hostHeader: string, pathname: string, rootDomain: string): Route {
  const host = hostHeader.toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
  const root = rootDomain.toLowerCase();

  const isPlatform =
    PLATFORM_HOSTS.has(host) || host === root || host === `www.${root}` || host.endsWith(".vercel.app");

  if (!isPlatform && host.endsWith(`.${root}`)) {
    const sub = host.slice(0, -(root.length + 1));
    if (sub.includes(".") || RESERVED_SLUGS.has(sub)) return { kind: "platform" };
    return siteRoute(sub, pathname);
  }

  if (!isPlatform) return siteRoute(`~${host}`, pathname);

  const path = pathname.match(/^\/s\/([a-z0-9-]+)(\/en)?\/?$/);
  if (path) {
    return { kind: "rewrite", pathname: `/t/${path[2] ? "en" : "it"}/${path[1]}` };
  }
  const internal = pathname.match(/^\/t\/(it|en)\/([a-z0-9-]+)\/?$/);
  if (internal) {
    return { kind: "redirect", pathname: `/s/${internal[2]}${internal[1] === "en" ? "/en" : ""}` };
  }
  if (pathname.startsWith("/t/")) return { kind: "rewrite", pathname: "/t/it/~/missing" };
  return { kind: "platform" };
}

function siteRoute(key: string, pathname: string): Route {
  const k = encodeURIComponent(key);
  switch (pathname.replace(/\/$/, "") || "/") {
    case "/":
      return { kind: "rewrite", pathname: `/t/it/${k}` };
    case "/en":
      return { kind: "rewrite", pathname: `/t/en/${k}` };
    case "/robots.txt":
      return { kind: "rewrite", pathname: `/api/robots/${k}` };
    case "/sitemap.xml":
      return { kind: "rewrite", pathname: `/api/sitemap/${k}` };
    default:
      // Anything else on a client's host is a 404 rendered with the sites layout.
      return { kind: "rewrite", pathname: `/t/it/${k}/missing` };
  }
}
