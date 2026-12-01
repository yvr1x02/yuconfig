import { describe, expect, it } from "vitest";
import { DEMO_SITES } from "@/content/demo";
import { siteContentSchema, slugSchema, t } from "@/content/schema";

describe("demo content", () => {
  it.each(DEMO_SITES.map((d) => [d.slug, d.content] as const))("%s is valid", (_slug, content) => {
    expect(siteContentSchema.safeParse(content).success).toBe(true);
  });

  it("covers every sector and theme", () => {
    expect(new Set(DEMO_SITES.map((d) => d.content.sector))).toEqual(new Set(["restaurant", "shop"]));
    expect(new Set(DEMO_SITES.map((d) => d.content.theme)).size).toBe(4);
  });
});

describe("siteContentSchema", () => {
  const base = DEMO_SITES[0].content;

  it("rejects a range with identical start and end", () => {
    const bad = { ...base, hours: { ...base.hours, mon: [{ from: "10:00", to: "10:00" }] } };
    expect(siteContentSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects a closure that ends before it starts", () => {
    const bad = { ...base, closures: [{ id: "x", from: "2026-12-10", to: "2026-12-01" }] };
    expect(siteContentSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects image sources that are neither local nor https", () => {
    const bad = { ...base, hero: { ...base.hero, src: "javascript:alert(1)" } };
    expect(siteContentSchema.safeParse(bad).success).toBe(false);
  });

  it("requires Italian text but not English", () => {
    expect(siteContentSchema.safeParse({ ...base, tagline: { it: "Ciao" } }).success).toBe(true);
    expect(siteContentSchema.safeParse({ ...base, tagline: { en: "Hi" } }).success).toBe(false);
  });

  it("keeps sector-specific fields apart", () => {
    const shopWithMenu = { ...base, sector: "shop" };
    expect(siteContentSchema.safeParse(shopWithMenu).success).toBe(false);
  });
});

describe("helpers", () => {
  it("falls back to Italian", () => {
    expect(t({ it: "Ciao", en: "" }, "en")).toBe("Ciao");
    expect(t({ it: "Ciao", en: "Hi" }, "en")).toBe("Hi");
  });
  it("validates slugs", () => {
    expect(slugSchema.safeParse("mulino-vecchio").success).toBe(true);
    expect(slugSchema.safeParse("Mulino Vecchio").success).toBe(false);
    expect(slugSchema.safeParse("-x-").success).toBe(false);
  });
});
