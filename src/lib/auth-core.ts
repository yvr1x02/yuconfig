import { createHash, randomBytes } from "node:crypto";
import { and, count, eq, gt, gte, isNull } from "drizzle-orm";
import type { Db } from "@/db";
import { loginTokens, sessions, users } from "@/db/schema";

export const LOGIN_TOKEN_TTL_MS = 15 * 60 * 1000;
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const MAX_LINKS_PER_WINDOW = 3;

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
const newToken = () => randomBytes(32).toString("base64url");
export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export type LoginRequestResult =
  { status: "sent"; token: string } | { status: "unknown_email" } | { status: "rate_limited" };

/**
 * Create a one-time sign-in token. Only existing users (site owners) and
 * platform admins can sign in: the panel has no public sign-up. Callers must
 * show the same message for every outcome so emails can't be enumerated.
 */
export async function requestLoginToken(
  db: Db,
  rawEmail: string,
  opts: { isPlatformAdmin: (email: string) => boolean; now?: Date },
): Promise<LoginRequestResult> {
  const email = normalizeEmail(rawEmail);
  const now = opts.now ?? new Date();

  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (!user && !opts.isPlatformAdmin(email)) return { status: "unknown_email" };

  const windowStart = new Date(now.getTime() - LOGIN_TOKEN_TTL_MS);
  const [{ value: recent }] = await db
    .select({ value: count() })
    .from(loginTokens)
    .where(and(eq(loginTokens.email, email), gte(loginTokens.createdAt, windowStart)));
  if (recent >= MAX_LINKS_PER_WINDOW) return { status: "rate_limited" };

  const token = newToken();
  await db.insert(loginTokens).values({
    tokenHash: hashToken(token),
    email,
    createdAt: now,
    expiresAt: new Date(now.getTime() + LOGIN_TOKEN_TTL_MS),
  });
  return { status: "sent", token };
}

/** Exchange a sign-in token for a session. Each token works once. */
export async function consumeLoginToken(db: Db, token: string, now = new Date()) {
  const [row] = await db
    .update(loginTokens)
    .set({ usedAt: now })
    .where(and(eq(loginTokens.tokenHash, hashToken(token)), isNull(loginTokens.usedAt), gt(loginTokens.expiresAt, now)))
    .returning({ email: loginTokens.email });
  if (!row) return null;

  const [user] = await db
    .insert(users)
    .values({ email: row.email })
    .onConflictDoUpdate({ target: users.email, set: { email: row.email } })
    .returning({ id: users.id, email: users.email });

  return { ...(await createSession(db, user.id, now)), user };
}

/** Open a session for a user. Returns the raw token for the cookie. */
export async function createSession(db: Db, userId: string, now = new Date()) {
  const sessionToken = newToken();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
  await db.insert(sessions).values({ idHash: hashToken(sessionToken), userId, expiresAt, createdAt: now });
  return { sessionToken, expiresAt };
}

export async function findUserByEmail(db: Db, email: string) {
  const [row] = await db
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(eq(users.email, normalizeEmail(email)))
    .limit(1);
  return row ?? null;
}

export async function findSessionUser(db: Db, sessionToken: string, now = new Date()) {
  const [row] = await db
    .select({ id: users.id, email: users.email })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.idHash, hashToken(sessionToken)), gt(sessions.expiresAt, now)))
    .limit(1);
  return row ?? null;
}

export async function deleteSession(db: Db, sessionToken: string) {
  await db.delete(sessions).where(eq(sessions.idHash, hashToken(sessionToken)));
}
