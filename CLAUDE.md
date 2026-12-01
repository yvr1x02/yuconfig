# YuConfig — note per Claude Code

@AGENTS.md

- Stack: Next.js 16 (App Router, Cache Components, `proxy.ts`), React 19, Tailwind v4, TypeScript, Drizzle (Neon in prod, PGlite in locale), Zod 4, Vitest.
- Prima di usare un'API di Next leggi la guida in `node_modules/next/dist/docs/`: è cambiato molto rispetto alle versioni precedenti.
- Lo schema dei contenuti è uno solo (`src/content/schema.ts`): template, configuratore e pannello lo condividono. Vedi `docs/adr/`.
- Ogni dato che dipende dall'ora si calcola nel browser (`useNow`), mai nelle pagine in cache.
- Dopo ogni scrittura su un sito: `updateTag(siteTag(id))`.
- Prima di consegnare: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
- Commit: solo il titolo, senza descrizione e senza `Co-Authored-By`. Niente emoji.
