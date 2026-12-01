import { describe, expect, it } from "vitest";
import { resolveRoute } from "@/lib/routing";

const root = "yuconfig.it";

describe("resolveRoute", () => {
  it("leaves platform pages alone", () => {
    expect(resolveRoute("yuconfig.it", "/", root)).toEqual({ kind: "platform" });
    expect(resolveRoute("www.yuconfig.it", "/crea", root)).toEqual({ kind: "platform" });
    expect(resolveRoute("yuconfig-git-main.vercel.app", "/admin", root)).toEqual({ kind: "platform" });
    expect(resolveRoute("localhost:3000", "/admin", "localhost")).toEqual({ kind: "platform" });
  });

  it("serves sites on platform paths", () => {
    expect(resolveRoute("yuconfig.it", "/s/mulino", root)).toEqual({ kind: "rewrite", pathname: "/t/it/mulino" });
    expect(resolveRoute("yuconfig.it", "/s/mulino/en", root)).toEqual({ kind: "rewrite", pathname: "/t/en/mulino" });
    expect(resolveRoute("localhost:3000", "/s/mulino/", "localhost")).toEqual({
      kind: "rewrite",
      pathname: "/t/it/mulino",
    });
  });

  it("hides internal paths behind the public ones", () => {
    expect(resolveRoute("yuconfig.it", "/t/en/mulino", root)).toEqual({ kind: "redirect", pathname: "/s/mulino/en" });
  });

  it("serves sites on subdomains", () => {
    expect(resolveRoute("mulino.yuconfig.it", "/", root)).toEqual({ kind: "rewrite", pathname: "/t/it/mulino" });
    expect(resolveRoute("mulino.yuconfig.it", "/en", root)).toEqual({ kind: "rewrite", pathname: "/t/en/mulino" });
    expect(resolveRoute("mulino.localhost:3000", "/", "localhost")).toEqual({
      kind: "rewrite",
      pathname: "/t/it/mulino",
    });
    expect(resolveRoute("mulino.yuconfig.it", "/sitemap.xml", root)).toEqual({
      kind: "rewrite",
      pathname: "/api/sitemap/mulino",
    });
  });

  it("does not treat reserved or nested subdomains as sites", () => {
    expect(resolveRoute("admin.yuconfig.it", "/", root)).toEqual({ kind: "platform" });
    expect(resolveRoute("a.b.yuconfig.it", "/", root)).toEqual({ kind: "platform" });
  });

  it("serves custom domains", () => {
    expect(resolveRoute("TrattoriaMulino.it", "/", root)).toEqual({
      kind: "rewrite",
      pathname: "/t/it/~trattoriamulino.it",
    });
    expect(resolveRoute("trattoriamulino.it", "/robots.txt", root)).toEqual({
      kind: "rewrite",
      pathname: "/api/robots/~trattoriamulino.it",
    });
  });

  it("returns 404 for other paths on a client host", () => {
    expect(resolveRoute("mulino.yuconfig.it", "/admin", root)).toEqual({
      kind: "rewrite",
      pathname: "/t/it/mulino/missing",
    });
  });
});

import { buildJsonLd, jsonLdScript } from "@/content/seo";
import { DEMO_SITES } from "@/content/demo";

describe("structured data", () => {
  it("describes a restaurant for local search", () => {
    const ld = buildJsonLd(DEMO_SITES[0].content, "https://mulino-vecchio.yuconfig.it/", "it");
    expect(ld["@type"]).toBe("Restaurant");
    expect(ld.address.postalCode).toBe("52100");
    expect(ld.telephone).toBe("+390575000001");
    expect(ld.openingHoursSpecification.length).toBeGreaterThan(5);
    expect(ld.image?.[0]).toBe("https://mulino-vecchio.yuconfig.it/demo/mulino-hero.svg");
  });
  it("cannot break out of the script tag", () => {
    expect(jsonLdScript({ x: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });
});
