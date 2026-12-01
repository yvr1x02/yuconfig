import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { upgradeContent } from "@/content/upgrade";
import {
  siteContentSchema,
  slugSchema,
  RESERVED_SLUGS,
  type SiteContent,
  type SiteContentInput,
} from "@/content/schema";
import type { Db } from "@/db";
import { siteMembers, sites, users } from "@/db/schema";

export type SiteRecord = {
  id: string;
  slug: string;
  domain: string | null;
  content: SiteContent;
  published: boolean;
  isDemo: boolean;
};

const columns = {
  id: sites.id,
  slug: sites.slug,
  domain: sites.domain,
  content: sites.content,
  published: sites.published,
  isDemo: sites.isDemo,
};

/** Content written by older versions is upgraded on read; broken rows are skipped. */
function normalize<T extends { content: unknown; slug: string }>(
  row: T | undefined,
): (T & { content: SiteContent }) | null {
  if (!row) return null;
  const parsed = siteContentSchema.safeParse(upgradeContent(row.content));
  if (!parsed.success) {
    console.error(`[yuconfig] contenuto non valido per "${row.slug}"`, parsed.error.issues.slice(0, 3));
    return null;
  }
  return { ...row, content: parsed.data };
}

/** Site keys are a slug, or `~` followed by a custom domain (set by the proxy). */
export async function findSiteByKey(db: Db, key: string): Promise<SiteRecord | null> {
  const where = key.startsWith("~") ? eq(sites.domain, key.slice(1).toLowerCase()) : eq(sites.slug, key);
  const [row] = await db
    .select(columns)
    .from(sites)
    .where(and(where, eq(sites.published, true)))
    .limit(1);
  return row ?? null;
}

export async function findSiteById(db: Db, id: string): Promise<SiteRecord | null> {
  const [row] = await db.select(columns).from(sites).where(eq(sites.id, id)).limit(1);
  return normalize(row);
}

export async function listPublishedSites(db: Db) {
  return db
    .select({ slug: sites.slug, domain: sites.domain, isDemo: sites.isDemo, name: jsonName(), sector: jsonSector() })
    .from(sites)
    .where(eq(sites.published, true))
    .orderBy(asc(sites.createdAt), asc(sites.slug));
}

// JSON fields read without loading the whole content
function jsonName() {
  return sql<string>`${sites.content}->>'name'`;
}
function jsonSector() {
  return sql<string>`${sites.content}->>'sector'`;
}

export class SiteValidationError extends Error {
  constructor(public readonly issues: { path: string; message: string }[]) {
    super(`Contenuto del sito non valido: ${issues.map((i) => `${i.path || "sito"} — ${i.message}`).join("; ")}`);
  }
}

export function validateContent(input: unknown): SiteContent {
  const parsed = siteContentSchema.safeParse(upgradeContent(input));
  if (!parsed.success) {
    throw new SiteValidationError(parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })));
  }
  return parsed.data;
}

export async function updateSiteContent(db: Db, id: string, input: unknown): Promise<SiteRecord> {
  const current = await findSiteById(db, id);
  if (!current) throw new Error("Sito non trovato");
  const content = validateContent(input);
  const [row] = await db
    .update(sites)
    .set({ content, updatedAt: new Date() })
    .where(eq(sites.id, id))
    .returning(columns);
  return { ...row, content };
}

export async function createSite(
  db: Db,
  input: { slug: string; content: SiteContentInput; ownerEmail?: string; domain?: string; isDemo?: boolean },
): Promise<SiteRecord> {
  const slug = slugSchema.parse(input.slug);
  if (RESERVED_SLUGS.has(slug)) throw new Error(`Lo slug "${slug}" è riservato`);
  const content = validateContent(input.content);

  const [site] = await db
    .insert(sites)
    .values({ slug, content, domain: input.domain?.toLowerCase(), isDemo: input.isDemo ?? false })
    .returning(columns);
  site.content = content;

  if (input.ownerEmail) await addMember(db, site.id, input.ownerEmail);
  return site;
}

export async function addMember(db: Db, siteId: string, email: string) {
  const normalized = email.trim().toLowerCase();
  const [user] = await db
    .insert(users)
    .values({ email: normalized })
    .onConflictDoUpdate({ target: users.email, set: { email: normalized } })
    .returning({ id: users.id });
  await db.insert(siteMembers).values({ siteId, userId: user.id }).onConflictDoNothing();
  return user.id;
}

/** Sites a user may edit. Platform admins see every site. */
export async function listEditableSites(db: Db, userId: string, isPlatformAdmin: boolean) {
  const base = db
    .select({ id: sites.id, slug: sites.slug, isDemo: sites.isDemo, name: jsonName(), sector: jsonSector() })
    .from(sites);
  if (isPlatformAdmin) return base.orderBy(asc(sites.createdAt), asc(sites.slug));
  const memberships = db.select({ id: siteMembers.siteId }).from(siteMembers).where(eq(siteMembers.userId, userId));
  return base.where(inArray(sites.id, memberships)).orderBy(asc(sites.createdAt), asc(sites.slug));
}

export async function canEditSite(db: Db, userId: string, siteId: string, isPlatformAdmin: boolean) {
  if (isPlatformAdmin) return true;
  const [row] = await db
    .select({ siteId: siteMembers.siteId })
    .from(siteMembers)
    .where(and(eq(siteMembers.userId, userId), eq(siteMembers.siteId, siteId)))
    .limit(1);
  return Boolean(row);
}

/** Any site with this slug, published or not (for availability checks). */
export async function findSiteBySlugAnyState(db: Db, slug: string) {
  const [row] = await db.select({ id: sites.id }).from(sites).where(eq(sites.slug, slug)).limit(1);
  return row ?? null;
}
