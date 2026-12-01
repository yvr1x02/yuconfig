# 0001 — Un solo schema per i contenuti

**Stato:** accettata · dicembre 2026

## Contesto

Gli stessi dati (nome, orari, menù, foto) passano da tre punti: il configuratore pubblico, il pannello del titolare e i template che li mostrano. Tre modelli diversi vorrebbero dire tre posti dove la validazione può divergere.

## Decisione

- Un unico schema Zod in `src/content/schema.ts`, con unione discriminata sul settore (`restaurant` | `shop`).
- I contenuti di un sito sono salvati come un unico documento JSONB nella tabella `sites`. Le colonne relazionali sono solo ciò che serve al routing e ai permessi (`slug`, `domain`, `published`, `is_demo`).
- Ogni scrittura passa da `validateContent()`. Il settore non può cambiare dopo la creazione.
- I testi sono `{ it, en? }`: l'italiano è obbligatorio, l'inglese ricade sull'italiano.

## Conseguenze

- Il configuratore esporta esattamente il documento che il database accetta, e `pnpm site:create` lo importa senza conversioni.
- Aggiungere un campo significa toccare lo schema e i componenti, non il database.
- Le interrogazioni dentro i contenuti (es. "tutti i piatti vegani di tutti i siti") non sono un caso d'uso: se lo diventassero, servirebbero colonne o tabelle dedicate.
