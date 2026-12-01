import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast } from "@/content/color";
import { DEMO_SITES } from "@/content/demo";
import { applyOwnerEdits } from "@/content/owner-edits";
import { BLOCK_TYPES, SECTORS, siteContentSchema, slugSchema, t, type SiteContent } from "@/content/schema";
import { PALETTE_LIST, resolveColors } from "@/content/style";
import { upgradeContent } from "@/content/upgrade";

const base = DEMO_SITES[0].content;
const clone = (c: SiteContent) => structuredClone(c);

describe("demo content", () => {
  it.each(DEMO_SITES.map((d) => [d.slug, d.content] as const))("%s is valid", (_slug, content) => {
    expect(siteContentSchema.safeParse(content).success).toBe(true);
  });

  it("covers every sector and every block type", () => {
    expect(new Set(DEMO_SITES.map((d) => d.content.sector))).toEqual(new Set(SECTORS));
    const used = new Set(DEMO_SITES.flatMap((d) => d.content.blocks.map((b) => b.type)));
    expect(BLOCK_TYPES.filter((type) => !used.has(type))).toEqual([]);
  });
});

describe("siteContentSchema", () => {
  it("rejects a range with identical start and end", () => {
    const bad = { ...base, hours: { ...base.hours, mon: [{ from: "10:00", to: "10:00" }] } };
    expect(siteContentSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects a closure that ends before it starts", () => {
    const bad = { ...base, closures: [{ id: "x", from: "2026-12-10", to: "2026-12-01" }] };
    expect(siteContentSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects image sources that are neither local nor https", () => {
    const bad = clone(base);
    const hero = bad.blocks.find((b) => b.type === "hero")!;
    if (hero.type === "hero") hero.image = { src: "javascript:alert(1)", alt: { it: "x" } };
    expect(siteContentSchema.safeParse(bad).success).toBe(false);
  });

  it("requires an opening block and unique block ids", () => {
    expect(siteContentSchema.safeParse({ ...base, blocks: base.blocks.filter((b) => b.type !== "hero") }).success).toBe(
      false,
    );
    expect(siteContentSchema.safeParse({ ...base, blocks: [...base.blocks, base.blocks[0]] }).success).toBe(false);
  });

  it("rejects unknown variants", () => {
    const bad = clone(base);
    (bad.blocks[0] as { variant: string }).variant = "spiral";
    expect(siteContentSchema.safeParse(bad).success).toBe(false);
  });

  it("requires Italian text but not English", () => {
    const ok = clone(base);
    const hero = ok.blocks[0];
    if (hero.type === "hero") hero.tagline = { it: "Ciao" };
    expect(siteContentSchema.safeParse(ok).success).toBe(true);
    if (hero.type === "hero") hero.tagline = { it: "", en: "Hi" };
    expect(siteContentSchema.safeParse(ok).success).toBe(false);
  });
});

describe("upgrade from v1", () => {
  it("turns the fixed layout into blocks and the theme into a style", () => {
    const v1 = JSON.parse(readFileSync("tests/fixtures/v1-site.json", "utf8"));
    const parsed = siteContentSchema.parse(upgradeContent(v1));
    expect(parsed.style).toMatchObject({ palette: "notte", fonts: "notturno" });
    expect(parsed.blocks.map((b) => b.type)).toEqual(["hero", "about", "menu", "info"]);
    expect(parsed.blocks[0]).toMatchObject({ variant: "full", tagline: { it: "Uno slogan" } });
  });

  it("leaves current content alone", () => {
    expect(upgradeContent(base)).toBe(base);
  });
});

describe("style", () => {
  it("keeps every palette readable", () => {
    for (const p of PALETTE_LIST) {
      const c = resolveColors({ palette: p.id });
      expect(contrast(c.ink, c.bg)).toBeGreaterThanOrEqual(7);
      expect(contrast(c.muted, c.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.accent, c.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.accentInk, c.accent)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("fixes brand colours that would be unreadable", () => {
    for (const accent of ["#FFEE00", "#00FFFF", "#111111", "#FF66CC"]) {
      for (const palette of ["terracotta", "notte"] as const) {
        const c = resolveColors({ palette, accent });
        expect(contrast(c.accent, c.bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(c.accentInk, c.accent)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe("owner edits", () => {
  it("keep structure and style, accept content", () => {
    const edited = clone(base);
    edited.style.palette = "lavanda";
    edited.blocks.reverse();
    const menu = edited.blocks.find((b) => b.type === "menu")!;
    if (menu.type === "menu") {
      menu.variant = "cards";
      menu.categories[0].items[0].price = 99;
    }
    edited.blocks.push({ id: "nuovo", type: "text", variant: "plain", hidden: false, text: { it: "Ciao" } });
    edited.name = "Nuovo nome";

    const result = applyOwnerEdits(base, edited);
    expect(result.style).toEqual(base.style);
    expect(result.blocks.map((b) => [b.id, b.variant])).toEqual(base.blocks.map((b) => [b.id, b.variant]));
    const resultMenu = result.blocks.find((b) => b.type === "menu");
    expect(resultMenu?.type === "menu" && resultMenu.categories[0].items[0].price).toBe(99);
    expect(result.name).toBe("Nuovo nome");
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
  });
});

import { createBlock, duplicateBlock } from "@/content/block-factory";

describe("block factory", () => {
  it.each(SECTORS)("creates a valid block of every type for %s", (sector) => {
    const site = clone(base);
    site.sector = sector;
    for (const type of BLOCK_TYPES) site.blocks.push(createBlock(type, sector, site.blocks));
    const result = siteContentSchema.safeParse(site);
    expect(result.success ? [] : result.error.issues).toEqual([]);
  });

  it("gives duplicates a fresh id", () => {
    const copy = duplicateBlock(base.blocks[0], base.blocks);
    expect(copy.id).not.toBe(base.blocks[0].id);
    expect(siteContentSchema.safeParse({ ...base, blocks: [...base.blocks, copy] }).success).toBe(true);
  });
});
