/** Applies the SQL migrations in /drizzle to the database in DATABASE_URL (Neon). */
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL mancante. In locale non serve: PGlite si migra da solo.");
  process.exit(1);
}
await migrate(drizzle({ client: neon(url) }), { migrationsFolder: "drizzle" });
console.log("Migrazioni applicate.");
