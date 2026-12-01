import { count } from "drizzle-orm";
import { DEMO_SITES } from "@/content/demo";
import type { Db } from "./index";
import { siteMembers, sites, users } from "./schema";

export const DEMO_OWNER_EMAIL = "demo@yuconfig.local";

/** Insert the demo sites and a demo owner that manages all of them. */
export async function seedDemo(db: Db) {
  const inserted = await db
    .insert(sites)
    // Staggered timestamps keep the demos in a stable order in every list.
    .values(
      DEMO_SITES.map((d, i) => ({
        slug: d.slug,
        content: d.content,
        isDemo: true,
        createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, i)),
      })),
    )
    .onConflictDoNothing({ target: sites.slug })
    .returning({ id: sites.id });

  const [owner] = await db
    .insert(users)
    .values({ email: DEMO_OWNER_EMAIL })
    .onConflictDoUpdate({ target: users.email, set: { email: DEMO_OWNER_EMAIL } })
    .returning({ id: users.id });

  if (inserted.length) {
    await db
      .insert(siteMembers)
      .values(inserted.map((s) => ({ siteId: s.id, userId: owner.id })))
      .onConflictDoNothing();
  }
  return inserted.length;
}

export async function seedIfEmpty(db: Db) {
  const [{ value }] = await db.select({ value: count() }).from(sites);
  if (value === 0) await seedDemo(db);
}
