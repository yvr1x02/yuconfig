import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

type DbGlobal = typeof globalThis & { __yuconfigDb?: Promise<Db> };

/**
 * Production talks to Neon over HTTP (DATABASE_URL). Without DATABASE_URL the
 * app runs on PGlite, an embedded Postgres: data lives in `.data/pglite`, the
 * schema is migrated and the demo sites are seeded on first use, so
 * `pnpm dev` works with zero setup. Builds without a database get a throwaway
 * in-memory instance per worker to avoid concurrent access to the same folder.
 */
export function getDb(): Promise<Db> {
  const g = globalThis as DbGlobal;
  g.__yuconfigDb ??= createDb().catch((error) => {
    g.__yuconfigDb = undefined;
    throw error;
  });
  return g.__yuconfigDb;
}

async function createDb(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-http");
    return drizzle({ client: neon(url), schema }) as unknown as Db;
  }

  const inMemory = process.env.NEXT_PHASE === "phase-production-build" || process.env.PGLITE_MEMORY === "1";
  return createLocalDb(inMemory ? undefined : (process.env.PGLITE_DIR ?? ".data/pglite"));
}

/** Embedded Postgres, migrated and seeded. `dataDir` undefined = in memory. */
export async function createLocalDb(dataDir?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const { seedIfEmpty } = await import("./seed");

  if (dataDir) {
    const { mkdirSync } = await import("node:fs");
    mkdirSync(dataDir, { recursive: true });
  }
  const client = new PGlite(dataDir);
  const db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: `${process.cwd()}/drizzle` });
  await seedIfEmpty(db as unknown as Db);
  return db as unknown as Db;
}

export { schema };
