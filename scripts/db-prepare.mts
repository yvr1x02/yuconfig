/**
 * Runs before `next build`. With DATABASE_URL (Vercel + Neon) it applies the
 * pending migrations and, on an empty database, inserts the demo sites, so a
 * deploy is enough to set everything up. Without DATABASE_URL (local, CI) it
 * does nothing: PGlite migrates itself on first use.
 */
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { seedIfEmpty } from "@/db/seed";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[db:prepare] DATABASE_URL non impostata: niente da fare.");
  process.exit(0);
}

const db = drizzle({ client: neon(url), schema });
await migrate(db, { migrationsFolder: "drizzle" });
await seedIfEmpty(db as unknown as Db);
console.log("[db:prepare] Database pronto.");
