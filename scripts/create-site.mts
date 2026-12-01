/**
 * Creates a client site from a configurator export.
 *
 *   pnpm site:create mulino.json --owner titolare@email.it [--slug mulino] [--domain trattoriamulino.it]
 *
 * Uses DATABASE_URL when set, otherwise the local PGlite database
 * (stop `pnpm dev` first: PGlite allows one process at a time).
 */
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { getDb } from "@/db";
import { createSite, SiteValidationError } from "@/lib/sites-repo";
import { publicSiteUrl } from "@/lib/urls";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { owner: { type: "string" }, slug: { type: "string" }, domain: { type: "string" } },
});

const file = positionals[0];
if (!file || !values.owner) {
  console.error("Uso: pnpm site:create <file.json> --owner <email> [--slug <slug>] [--domain <dominio>]");
  process.exit(1);
}

const payload = JSON.parse(readFileSync(file, "utf8"));
const content = payload.content ?? payload;
const slug = values.slug ?? payload.slug;
if (!slug) {
  console.error("Manca lo slug: passalo con --slug");
  process.exit(1);
}

try {
  const site = await createSite(await getDb(), { slug, content, ownerEmail: values.owner, domain: values.domain });
  console.log(`Creato "${site.content.name}"`);
  console.log(`  sito:    ${publicSiteUrl(site)}`);
  console.log(`  titolare: ${values.owner} (entra da /admin/login con questa email)`);
} catch (error) {
  if (error instanceof SiteValidationError) {
    console.error("Configurazione non valida:");
    for (const issue of error.issues) console.error(`  - ${issue.path}: ${issue.message}`);
  } else {
    console.error(error instanceof Error ? error.message : error);
  }
  process.exit(1);
}
process.exit(0);
