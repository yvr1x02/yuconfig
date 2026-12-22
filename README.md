# YuConfig

[![CI](https://github.com/yvr1x02/yuconfig/actions/workflows/ci.yml/badge.svg)](https://github.com/yvr1x02/yuconfig/actions/workflows/ci.yml)

Strumento per creare e gestire i siti di attività locali: ristoranti, bar, negozi, parrucchieri ed estetisti, B&B, artigiani. È un'unica app Next.js che serve molti siti, uno per sottodominio o dominio: un configuratore a blocchi per comporli e pubblicarli, un pannello semplice perché il titolare li aggiorni dal telefono.

Si prova in locale con due comandi, senza configurare niente e con sette siti dimostrativi già pronti ([Avvio in locale](#avvio-in-locale)).

![Il configuratore: a sinistra le impostazioni della sezione selezionata, a destra l'anteprima dal vivo con la barra delle azioni](docs/screenshots/configurator.png)

![Quattro siti demo su telefono, ognuno con struttura, palette e caratteri diversi](docs/screenshots/sites-mobile.png)

<p align="center">
  <img src="docs/screenshots/owner-today.png" width="300" alt="Il pannello del titolare su telefono, aperto sulla scheda Oggi">
</p>

## In breve

- **Pagina a blocchi.** Dieci tipi di sezione (apertura, chi siamo, menù, prodotti, servizi, galleria, orari e contatti, testo, citazione, avviso): si aggiungono, si riordinano, si nascondono e ognuno ha 2–4 varianti.
- **Stile indipendente dalla struttura.** 8 palette o il colore del marchio, con il contrasto corretto in automatico; 8 coppie di caratteri; angoli squadrati, morbidi o rotondi; spazi ariosi o compatti; logo.
- **“Aperto ora”** calcolato sul fuso di Roma, anche per gli orari dopo mezzanotte, e chiusure straordinarie mostrate in cima al sito.
- **Italiano e inglese** per ogni testo, con ripiego automatico sull'italiano.
- **Configuratore** (`/crea`): componi la pagina, scegli lo stile, compila i dati e guarda il sito dal vivo. Clicchi una sezione nell'anteprima per modificarla, spostarla, duplicarla o aggiungerne una sotto; tutto si annulla con ⌘/Ctrl Z. Chi visita può provarlo; tu (amministratore) lo pubblichi con un clic, con il controllo dell'indirizzo mentre scrivi.
- **Pannello per il titolare** (`/admin`): accesso con link via email. Si apre su "Oggi": stato del locale, "Chiudi oggi" o "Chiudi domani" con un tocco, scorciatoie alle sezioni. Il titolare cambia testi, prezzi, foto, orari e chiusure, ma non la struttura né lo stile.
- **SEO locale**: dati strutturati schema.org per tipo di attività, sitemap e robots per ogni sito, link hreflang.

## Il flusso

1. **Componi** il sito in `/crea`: parti da un tipo di attività o da un esempio, poi sezioni, stile e dati.
2. **Pubblica** con “Crea sito”: scegli l'indirizzo, l'email del titolare e, se c'è, il dominio. Il sito è subito online.
3. **Il titolare lo aggiorna** da `/admin`: entra con un link via email e cambia i contenuti dal telefono.
4. **Quando serve cambiare struttura o stile**, dal pannello (da amministratore) apri il sito nel configuratore con “Cambia struttura e stile”.

Per pubblicare dal configuratore devi essere amministratore: la tua email va in `ADMIN_EMAILS`.

## Avvio in locale

Requisiti: Node 20.9+ e pnpm.

```bash
pnpm install
pnpm dev
```

Non serve configurare niente: senza `DATABASE_URL` l'app usa **PGlite** (Postgres incorporato) in `.data/pglite`, applica le migrazioni e inserisce da sola i sette siti dimostrativi.

| Indirizzo                              | Cosa c'è                                                                                     |
| -------------------------------------- | -------------------------------------------------------------------------------------------- |
| http://localhost:3000                  | Home di YuConfig                                                                             |
| http://localhost:3000/crea             | Configuratore                                                                                |
| http://localhost:3000/s/mulino-vecchio | Sito demo (anche `lume`, `ottobre`, `granaio`, `ciocca`, `casa-delle-rondini`, `legno-vivo`) |
| http://mulino-vecchio.localhost:3000   | Lo stesso sito su sottodominio                                                               |
| http://localhost:3000/admin            | Pannello                                                                                     |

**Entrare nel pannello in locale:** usa “Prova il pannello demo” (le modifiche ai siti demo non si salvano), oppure aggiungi la tua email a `ADMIN_EMAILS` in `.env.local`, chiedi il link e aprilo: senza `RESEND_API_KEY` il link compare nel terminale.

## Comandi

| Comando                                        | Cosa fa                                                                                       |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm dev`                                     | Server di sviluppo                                                                            |
| `pnpm build` / `pnpm start`                    | Build e avvio di produzione                                                                   |
| `pnpm test`                                    | Test (Vitest), database compreso con PGlite in memoria                                        |
| `pnpm build && pnpm test:e2e`                  | Test end-to-end (Playwright) su una build di produzione, con controlli di accessibilità (axe) |
| `pnpm lint` / `pnpm typecheck`                 | ESLint e TypeScript                                                                           |
| `pnpm db:generate`                             | Nuova migrazione dopo una modifica a `src/db/schema.ts`                                       |
| `pnpm db:migrate`                              | Applica le migrazioni al database in `DATABASE_URL` (Neon)                                    |
| `pnpm db:seed`                                 | Inserisce i siti dimostrativi                                                                 |
| `pnpm site:create <file.json> --owner <email>` | Crea un sito da una configurazione esportata                                                  |
| `pnpm demo:art`                                | Rigenera le illustrazioni dei siti demo                                                       |

La prima volta, per i test end-to-end, scarica il browser con `pnpm exec playwright install chromium`.

## Creare un sito da terminale

Il modo normale è il pulsante “Crea sito” del configuratore. In alternativa puoi scaricare la configurazione (“Scarica JSON”) e crearlo da terminale:

1. Nel configuratore componi il sito, poi “Scarica JSON”.
2. Crea il sito e collega il titolare:
   ```bash
   pnpm site:create trattoria-rossi.json --owner titolare@email.it --slug trattoria-rossi
   ```
   Con un dominio proprio aggiungi `--domain trattoriarossi.it`. In locale ferma prima `pnpm dev`: PGlite accetta un solo processo alla volta.
3. Il titolare entra da `/admin/login` con la sua email e completa menù, foto e orari.

Un esempio pronto è in `examples/osteria-di-prova.json`.

## Messa online (Vercel + Neon)

1. Su Vercel importa il repository.
2. Nella scheda **Storage** del progetto crea un database **Neon** e collegalo: `DATABASE_URL` viene aggiunta in automatico. A ogni build `pnpm db:prepare` applica le migrazioni e, se il database è vuoto, inserisce i siti demo.
3. Imposta le altre variabili di `.env.example` (almeno `APP_URL`, `ADMIN_EMAILS`, `RESEND_API_KEY`, `MAIL_FROM`).
4. Per le foto crea uno store **Vercel Blob**: `BLOB_READ_WRITE_TOKEN` viene aggiunto in automatico.
5. Per le email crea una chiave su **Resend**. Senza un dominio verificato usa `MAIL_FROM="YuConfig <onboarding@resend.dev>"`: Resend consegna solo all'indirizzo con cui ti sei registrato, che basta per entrare come amministratore.
6. **Sottodomini:** aggiungi al progetto il dominio `*.tuodominio.it` (serve un dominio tuo, con i nameserver di Vercel) e imposta `ROOT_DOMAIN=tuodominio.it`. Senza dominio i siti restano raggiungibili su `/s/<slug>`. I domini dei clienti si aggiungono al progetto Vercel e nel campo `domain` del sito.

> **Nota sul piano Hobby di Vercel:** è solo per uso non commerciale. Per la demo e il portfolio va bene; per i siti di clienti paganti serve il piano Pro (o un altro hosting).

## Com'è fatto

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4, Drizzle su Postgres (Neon in produzione, PGlite in locale), Zod 4, Vitest e Playwright.

## Struttura

```
src/
  app/
    (platform)/        home, configuratore, pannello (layout con l'identità di YuConfig)
    (sites)/t/[locale]/[site]/   siti dei clienti (layout separato, lang per lingua)
    api/robots|sitemap/          robots.txt e sitemap.xml per ogni sito
  components/
    site/              SiteView e i blocchi (site/blocks), uguali in pagina e in anteprima
    studio/            configuratore: pagina a blocchi, stile, attività, pubblicazione
    editor/            editor dei contenuti, condivisi tra configuratore e pannello
    configurator/      cornice di anteprima telefono/computer
  content/             schema Zod v2, stile e colori, settori, orari, testi it/en, SEO, demo
  db/                  schema Drizzle, connessione (Neon / PGlite), seed
  lib/                 accesso ai dati, autenticazione, routing, upload, email
  proxy.ts             sottodominio / dominio → sito giusto
drizzle/               migrazioni SQL
docs/adr/              decisioni architetturali
tests/                 test Vitest
```

## Qualità

- **Test unitari** (Vitest): orari e "aperto ora", schema e migrazione dei contenuti, stile e contrasto, routing, dati strutturati, database e accesso, cronologia del configuratore.
- **Test end-to-end** (Playwright, cartella `e2e/`): siti pubblici, configuratore, pubblicazione da amministratore, pannello del titolare, telefono, e controllo di accessibilità WCAG 2 AA con axe sulle pagine principali.
- **CI** (GitHub Actions): lint, tipi, test unitari e build a ogni push; poi i test end-to-end su una build di produzione.

## Decisioni

- [0001](docs/adr/0001-schema-unico-dei-contenuti.md): un solo schema per siti, configuratore e pannello
- [0002](docs/adr/0002-multi-sito-con-proxy-e-cache.md): multi-sito con proxy e cache per sito
- [0003](docs/adr/0003-pglite-in-locale-neon-in-produzione.md): PGlite in locale, Neon in produzione
- [0004](docs/adr/0004-accesso-con-link-via-email.md): accesso con link via email
- [0005](docs/adr/0005-template-con-container-query.md): template con container query, anteprima senza iframe
- [0006](docs/adr/0006-pagina-a-blocchi-e-stile-separato.md): pagina a blocchi, stile separato dalla struttura

## Personalizzare

| Vuoi cambiare…                      | Dove                                                                                                                            |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Palette, coppie di caratteri, forme | `src/content/style.ts` (e gli elenchi in `schema.ts`)                                                                           |
| Un blocco o le sue varianti         | `src/components/site/blocks/` e `BLOCK_INFO` in `src/content/sectors.ts`                                                        |
| Un nuovo tipo di blocco             | schema in `schema.ts`, componente in `site/blocks`, editor in `editor/block-content.tsx`, default in `content/block-factory.ts` |
| Un nuovo tipo di attività           | `SECTORS` in `schema.ts`, `SECTOR_LIST` in `sectors.ts`, un esempio in `content/demo`                                           |
| Testi fissi dei siti (it/en)        | `src/content/i18n.ts`                                                                                                           |
