# 0003 — PGlite in locale, Neon in produzione

**Stato:** accettata · dicembre 2026

## Contesto

Il progetto deve partire con `pnpm install && pnpm dev`, senza account né Docker, ma in produzione serve un Postgres vero e serverless.

## Decisione

- Drizzle ORM con un solo schema e le stesse query su due driver: `drizzle-orm/neon-http` se c'è `DATABASE_URL`, altrimenti PGlite (Postgres compilato in WASM) in `.data/pglite`.
- In locale migrazioni e dati demo si applicano da soli al primo accesso.
- Durante `next build` senza database ogni worker usa un PGlite in memoria, perché PGlite non regge più processi sulla stessa cartella. Per lo stesso motivo, senza database `generateStaticParams` prerenderizza solo le demo.
- Niente transazioni: il driver HTTP di Neon non le supporta. Le scritture sono singole istruzioni (gli upsert usano `ON CONFLICT`) e il consumo del token di accesso è un `UPDATE … RETURNING` atomico.
- I test usano PGlite in memoria: girano sul vero SQL di Postgres, non su un mock.

## Conseguenze

- `pnpm site:create` in locale richiede di fermare prima `pnpm dev`.
- Una build locale mostra i dati demo della build finché un sito non viene modificato; su Vercel, con Neon, build e runtime leggono lo stesso database.
