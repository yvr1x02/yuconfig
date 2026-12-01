# YuConfig — note per Claude Code

@AGENTS.md

YuConfig crea e gestisce i siti di attività locali (ristoranti, bar, negozi, saloni, B&B, artigiani): un'unica app Next.js che serve molti siti, un configuratore a blocchi per l'amministratore e un pannello semplice per il titolare. Panoramica e comandi nel `README.md`, decisioni in `docs/adr/`.

## Stack

- Next.js 16 (App Router, Cache Components, `proxy.ts`), React 19, Tailwind v4, TypeScript, Drizzle (Neon in prod, PGlite in locale), Zod 4, Vitest. pnpm 10.
- Prima di usare un'API di Next leggi la guida in `node_modules/next/dist/docs/`: è cambiato molto rispetto alle versioni precedenti.

## Dove sta cosa

- `src/content/schema.ts`: lo schema unico dei contenuti (versione 2 a blocchi), condiviso da siti, configuratore e pannello. I contenuti vecchi passano da `upgradeContent`.
- `src/components/site/`: i siti pubblici (`SiteView` e `blocks/`). Componenti puri: girano uguali sul server e nell'anteprima.
- `src/components/studio/`: il configuratore. `src/components/editor/`: editor dei contenuti condivisi con il pannello del titolare.
- `src/content/style.ts`, `sectors.ts`, `block-factory.ts`: palette e caratteri, tipi di attività, valori predefiniti dei blocchi.

## Regole

- Un nuovo tipo di blocco tocca: schema, componente in `components/site/blocks`, editor in `components/editor/block-content.tsx`, default in `content/block-factory.ts`, nome e varianti in `BLOCK_INFO`.
- Il titolare non può cambiare struttura e stile: lo garantisce `applyOwnerEdits` lato server, non l'interfaccia.
- Ogni dato che dipende dall'ora si calcola nel browser (`useNow`), mai nelle pagine in cache.
- Dopo ogni scrittura su un sito: `updateTag(siteTag(id))`.
- Le Server Action ricontrollano sempre sessione e permessi.

## UX

- **Configuratore** (strumento dell'amministratore): ogni modifica è annullabile. Le modifiche ai contenuti passano da `update` (si uniscono in un passo mentre si scrive), quelle di struttura da `commit` (un passo ciascuna). Una nuova azione deve funzionare sia dall'elenco a sinistra sia dalla barra sul blocco nell'anteprima.
- **Pannello del titolare**: pensato per il telefono e per chi non è tecnico. Le azioni frequenti (chiudere oggi, togliere una chiusura) sono a un tocco e si salvano subito; il resto passa da "Salva e pubblica".
- Testi dell'interfaccia in italiano semplice, senza gergo tecnico. Ogni errore dice cosa fare e porta al campo da sistemare.
- Le azioni irreversibili chiedono conferma; nel configuratore basta ricordare che si può annullare.
- Tutto usabile da tastiera, con etichette accessibili (`aria-label` sui pulsanti con sola icona) e contrasto almeno AA.
- Controllo a 390 px (telefono) e a 1440 px prima di consegnare.

## Prima di consegnare

- `pnpm lint && pnpm typecheck && pnpm test && pnpm build`, poi `pnpm test:e2e` se hai toccato interfaccia o flussi.
- Una nuova funzione visibile all'utente ha il suo test end-to-end in `e2e/`.
- Commit: solo il titolo, senza descrizione e senza `Co-Authored-By`. Niente emoji.
