import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { DEMO_SITES } from "@/content/demo";
import { createLocalDb, type Db } from "@/db";
import { DEMO_OWNER_EMAIL } from "@/db/seed";
import { consumeLoginToken, findSessionUser, MAX_LINKS_PER_WINDOW, requestLoginToken } from "@/lib/auth-core";
import {
  addMember,
  canEditSite,
  createSite,
  findSiteByKey,
  listEditableSites,
  listPublishedSites,
  SiteValidationError,
  updateSiteContent,
} from "@/lib/sites-repo";

let db: Db;
beforeAll(async () => {
  db = await createLocalDb();
});

describe("sites", () => {
  it("seeds the demo sites", async () => {
    const list = await listPublishedSites(db);
    expect(list.map((s) => s.slug)).toEqual(DEMO_SITES.map((d) => d.slug));
    expect(list.every((s) => s.isDemo)).toBe(true);
    expect(list[0].name).toBe(DEMO_SITES[0].content.name);
  });

  it("finds sites by slug and by custom domain", async () => {
    const site = await createSite(db, {
      slug: "bar-centrale",
      domain: "BarCentrale.example",
      content: { ...DEMO_SITES[0].content, name: "Bar Centrale" },
    });
    expect((await findSiteByKey(db, "bar-centrale"))?.id).toBe(site.id);
    expect((await findSiteByKey(db, "~barcentrale.example"))?.id).toBe(site.id);
    expect(await findSiteByKey(db, "non-esiste")).toBeNull();
  });

  it("rejects reserved and malformed slugs", async () => {
    await expect(createSite(db, { slug: "admin", content: DEMO_SITES[0].content })).rejects.toThrow(/riservato/);
    await expect(createSite(db, { slug: "Bad Slug", content: DEMO_SITES[0].content })).rejects.toThrow();
  });

  it("validates content on update", async () => {
    const site = (await findSiteByKey(db, "mulino-vecchio"))!;
    const updated = await updateSiteContent(db, site.id, { ...site.content, name: "Il Mulino" });
    expect(updated.content.name).toBe("Il Mulino");

    await expect(updateSiteContent(db, site.id, { ...site.content, name: "" })).rejects.toBeInstanceOf(
      SiteValidationError,
    );
    // Content saved by the first version is upgraded on the way in.
    const v1 = JSON.parse(readFileSync("tests/fixtures/v1-site.json", "utf8"));
    const upgraded = await updateSiteContent(db, site.id, v1);
    expect(upgraded.content.version).toBe(2);
    expect((await findSiteByKey(db, "mulino-vecchio"))?.content.name).toBe("Vecchio Sito");
  });

  it("scopes editable sites to memberships", async () => {
    const site = (await findSiteByKey(db, "lume"))!;
    const userId = await addMember(db, site.id, "Owner@Lume.example");
    expect((await listEditableSites(db, userId, false)).map((s) => s.slug)).toEqual(["lume"]);
    expect(await canEditSite(db, userId, site.id, false)).toBe(true);
    const other = (await findSiteByKey(db, "ottobre"))!;
    expect(await canEditSite(db, userId, other.id, false)).toBe(false);
    expect(await canEditSite(db, userId, other.id, true)).toBe(true);
  });
});

describe("magic link auth", () => {
  const noAdmins = () => false;

  it("does not issue links to unknown emails", async () => {
    expect(await requestLoginToken(db, "nobody@example.com", { isPlatformAdmin: noAdmins })).toEqual({
      status: "unknown_email",
    });
  });

  it("issues links to platform admins even before their first login", async () => {
    const result = await requestLoginToken(db, "Boss@Example.com", {
      isPlatformAdmin: (e) => e === "boss@example.com",
    });
    expect(result.status).toBe("sent");
  });

  it("exchanges a token for a session exactly once", async () => {
    const result = await requestLoginToken(db, DEMO_OWNER_EMAIL, { isPlatformAdmin: noAdmins });
    if (result.status !== "sent") throw new Error("expected a token");
    const session = await consumeLoginToken(db, result.token);
    expect(session?.user.email).toBe(DEMO_OWNER_EMAIL);
    expect(await consumeLoginToken(db, result.token)).toBeNull();
    expect((await findSessionUser(db, session!.sessionToken))?.email).toBe(DEMO_OWNER_EMAIL);
    expect(await findSessionUser(db, "forged")).toBeNull();
  });

  it("rejects expired tokens and expired sessions", async () => {
    const past = new Date(Date.now() - 60 * 60 * 1000);
    const result = await requestLoginToken(db, "owner@lume.example", { isPlatformAdmin: noAdmins, now: past });
    if (result.status !== "sent") throw new Error("expected a token");
    expect(await consumeLoginToken(db, result.token)).toBeNull();

    const fresh = await requestLoginToken(db, "owner@lume.example", { isPlatformAdmin: noAdmins });
    if (fresh.status !== "sent") throw new Error("expected a token");
    const session = await consumeLoginToken(db, fresh.token);
    const farFuture = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    expect(await findSessionUser(db, session!.sessionToken, farFuture)).toBeNull();
  });

  it("rate limits link requests per email", async () => {
    const email = "owner@lume.example";
    const statuses = [];
    for (let i = 0; i < MAX_LINKS_PER_WINDOW + 1; i++) {
      statuses.push((await requestLoginToken(db, email, { isPlatformAdmin: noAdmins })).status);
    }
    expect(statuses.at(-1)).toBe("rate_limited");
  });
});
