# 0002 — Multi-sito con proxy, root layout separati e cache per sito

**Stato:** accettata · dicembre 2026

## Contesto

Una sola app deve servire la piattaforma (home, configuratore, pannello) e i siti dei clienti, su tre forme di indirizzo: `/s/<slug>` sul dominio principale, `<slug>.<root>` e domini propri. I siti cambiano raramente ma, quando il titolare salva, la modifica deve vedersi subito.

## Decisione

- `src/proxy.ts` (il vecchio middleware, Next 16) riscrive ogni richiesta verso il percorso interno `/t/<locale>/<chiave>`. La logica è una funzione pura (`lib/routing.ts`) coperta da test.
- La chiave è lo slug, oppure `~<dominio>` per i domini propri: niente query al database nel proxy.
- Due root layout con route group: `(platform)` e `(sites)/t/[locale]`. Così ogni sito ha il suo `<html lang>` (letto con `next/root-params`) e il suo CSS, senza ereditare niente dalla piattaforma.
- Con Cache Components la lettura del sito è una funzione `"use cache"` con tag `site:<id>`. Il pannello, dopo il salvataggio, chiama `updateTag()`: la pagina successiva è già aggiornata.
- I siti noti vengono prerenderizzati (`generateStaticParams`); i nuovi alla prima visita, poi restano in cache.
- Tutto ciò che dipende dall'ora (aperto ora, giorno evidenziato, avvisi di chiusura) è calcolato nel browser: una pagina in cache non mostra mai uno stato vecchio.

## Conseguenze

- Uno slug inesistente mostra la pagina 404 del sito ma, per lo streaming, con stato HTTP 200 e `noindex`. È accettabile per dei siti vetrina.
- I domini dei clienti vanno aggiunti a mano al progetto Vercel.
