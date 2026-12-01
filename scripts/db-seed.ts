/** Inserts the four demo sites (skips the ones that already exist). */
import { getDb } from "@/db";
import { seedDemo } from "@/db/seed";

const added = await seedDemo(await getDb());
console.log(added ? `Aggiunti ${added} siti dimostrativi.` : "I siti dimostrativi ci sono già.");
process.exit(0);
