# YuConfig

Starter kit per i siti di attività locali (ristoranti e negozi). È un'unica app Next.js che serve molti siti, uno per sottodominio o dominio, e comprende:

- **template** per ristoranti (menù con allergeni) e negozi (vetrina prodotti), in quattro stili: Trattoria, Notte, Mercato, Atelier;
- **“aperto ora”** calcolato sul fuso di Roma, anche per gli orari dopo mezzanotte, e chiusure straordinarie mostrate in cima al sito;
- **italiano e inglese** per ogni testo, con ripiego automatico sull'italiano;
- **configuratore pubblico** (`/crea`): scegli settore, stile e dati e vedi subito l'anteprima su telefono e computer;
- **pannello per il titolare** (`/admin`): accesso con link via email, modifica di orari, chiusure, menù, prodotti e foto, pubblicazione immediata;
- **SEO locale**: dati strutturati schema.org (`Restaurant` / `Store`), sitemap e robots per ogni sito, link hreflang.

## Avvio in locale

Requisiti: Node 20.9+ e pnpm.

```bash
pnpm install
pnpm dev
```

Non serve configurare niente: senza `DATABASE_URL` l'app usa **PGlite** (Postgres incorporato) in `.data/pglite`, applica le migrazioni e inserisce da sola i quattro siti dimostrativi.

| Indirizzo                              | Cosa c'è                                       |
| -------------------------------------- | ---------------------------------------------- |
| http://localhost:3000                  | Home di YuConfig                               |
| http://localhost:3000/crea             | Configuratore                                  |
| http://localhost:3000/s/mulino-vecchio | Sito demo (anche `lume`, `ottobre`, `granaio`) |
| http://mulino-vecchio.localhost:3000   | Lo stesso sito su sottodominio                 |
| http://localhost:3000/admin            | Pannello                                       |

**Entrare nel pannello in locale:** usa “Prova il pannello demo” (le modifiche ai siti demo non si salvano), oppure aggiungi la tua email a `ADMIN_EMAILS` in `.env.local`, chiedi il link e aprilo: senza `RESEND_API_KEY` il link compare nel terminale.

## Comandi

| Comando                                        | Cosa fa                                                    |
| ---------------------------------------------- | ---------------------------------------------------------- |
| `pnpm dev`                                     | Server di sviluppo                                         |
| `pnpm build` / `pnpm start`                    | Build e avvio di produzione                                |
| `pnpm test`                                    | Test (Vitest), database compreso con PGlite in memoria     |
| `pnpm lint` / `pnpm typecheck`                 | ESLint e TypeScript                                        |
| `pnpm db:generate`                             | Nuova migrazione dopo una modifica a `src/db/schema.ts`    |
| `pnpm db:migrate`                              | Applica le migrazioni al database in `DATABASE_URL` (Neon) |
| `pnpm db:seed`                                 | Inserisce i siti dimostrativi                              |
| `pnpm site:create <file.json> --owner <email>` | Crea un sito da una configurazione esportata               |
| `pnpm demo:art`                                | Rigenera le illustrazioni dei siti demo                    |

## Dal configuratore a un sito vero

1. Nel configuratore scegli settore, stile e dati, poi “Scarica la configurazione”.
2. Crea il sito e collega il titolare:
   ```bash
   pnpm site:create trattoria-rossi.json --owner titolare@email.it --slug trattoria-rossi
   ```
   Con un dominio proprio aggiungi `--domain trattoriarossi.it`. In locale ferma prima `pnpm dev`: PGlite accetta un solo processo alla volta.
3. Il titolare entra da `/admin/login` con la sua email e completa menù, foto e orari.

Un esempio pronto è in `examples/osteria-di-prova.json`.

## Messa online (Vercel + Neon)

1. Crea un database su Neon e copia la connection string.
2. Applica le migrazioni e, se vuoi, inserisci le demo:
   ```bash
   DATABASE_URL=... pnpm db:migrate
   DATABASE_URL=... pnpm db:seed
   ```
3. Su Vercel importa il repository e imposta le variabili di `.env.example`.
4. Per le foto crea uno store **Vercel Blob**: `BLOB_READ_WRITE_TOKEN` viene aggiunto in automatico.
5. Per le email crea una chiave su **Resend** e verifica il dominio del mittente (`MAIL_FROM`).
6. **Sottodomini:** aggiungi al progetto il dominio `*.tuodominio.it` (serve un dominio tuo, con i nameserver di Vercel) e imposta `ROOT_DOMAIN=tuodominio.it`. Senza dominio i siti restano raggiungibili su `/s/<slug>`. I domini dei clienti si aggiungono al progetto Vercel e nel campo `domain` del sito.

> **Nota sul piano Hobby di Vercel:** è solo per uso non commerciale. Per la demo e il portfolio va bene; per i siti di clienti paganti serve il piano Pro (o un altro hosting).

## Struttura

```
src/
  app/
    (platform)/        home, configuratore, pannello (layout con l'identità di YuConfig)
    (sites)/t/[locale]/[site]/   siti dei clienti (layout separato, lang per lingua)
    api/robots|sitemap/          robots.txt e sitemap.xml per ogni sito
  components/
    site/              template: SiteView e le sezioni, uguali in pagina e in anteprima
    configurator/      configuratore e cornice di anteprima
    editor/            editor del pannello
  content/             schema Zod, orari, temi, testi it/en, SEO, demo
  db/                  schema Drizzle, connessione (Neon / PGlite), seed
  lib/                 accesso ai dati, autenticazione, routing, upload, email
  proxy.ts             sottodominio / dominio → sito giusto
drizzle/               migrazioni SQL
docs/adr/              decisioni architetturali
tests/                 test Vitest
```

## Decisioni

Le scelte principali sono in [`docs/adr`](docs/adr): un solo schema per tutto, multi-sito con proxy e cache per sito, PGlite in locale, accesso con link via email, template con container query.
