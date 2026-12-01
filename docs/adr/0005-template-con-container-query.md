# 0005 — Template con container query e anteprima senza iframe

**Stato:** accettata · dicembre 2026

## Contesto

Configuratore e pannello devono mostrare il sito com'è davvero, anche in versione telefono, mentre si modifica, senza salvare.

## Decisione

- I template (`components/site`) sono componenti puri: niente fetch, niente API del server. Lo stesso `SiteView` gira sul server per i siti pubblici e nel browser per l'anteprima.
- Il layout usa le **container query** di Tailwind v4 (`@container`, `@3xl:`) e non le media query: dentro una cornice larga 390 px il template prende il layout da telefono anche se la finestra è larga.
- La cornice rende il sito alla larghezza reale del dispositivo e lo scala con `transform` per farlo stare nello spazio.
- I temi sono variabili CSS (`--site-*`) applicate alla radice del sito; Tailwind le espone come `bg-site-bg`, `font-site-display`, eccetera.
- I font sono self-hosted con Fontsource: nessuna richiesta a Google, né in build né per i visitatori.

## Conseguenze

- Anteprima istantanea, senza iframe né round-trip al server.
- Gli elementi `sticky` dentro la cornice scalata non sono perfetti: accettabile per un'anteprima.
