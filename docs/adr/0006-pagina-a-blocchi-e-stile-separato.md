# 0006 — Pagina a blocchi e stile separato dalla struttura

**Stato:** accettata · dicembre 2026 · sostituisce in parte la 0005

## Contesto

La prima versione aveva quattro "template" che erano in realtà quattro combinazioni di colori e caratteri sopra un'unica struttura: tutti i siti avevano le stesse sezioni nello stesso ordine. Il configuratore cambiava solo la superficie e due clienti dello stesso settore avrebbero avuto siti quasi identici.

## Decisione

- **Schema v2.** Un sito è: dati dell'attività (indirizzo, contatti, orari, chiusure), uno stile e una lista ordinata di blocchi. Ogni blocco ha `type`, `variant`, `hidden`, un titolo facoltativo e i suoi contenuti.
- **Dieci tipi di blocco** con 2–4 varianti ciascuno. Le sezioni alternano da sole lo sfondo in base alla posizione.
- **Stile su assi indipendenti**: palette, colore del marchio, coppia di caratteri, forma, densità. Il colore del marchio viene scurito o schiarito finché non raggiunge 4,5:1 di contrasto, quindi qualunque scelta resta leggibile.
- **Sei tipi di attività.** Il settore decide titoli predefiniti, testo del pulsante di prenotazione e tipo schema.org; non vincola i blocchi.
- **Il configuratore è lo strumento dell'amministratore.** Chi visita può provarlo (bozza nel browser, immagini dalla libreria); l'amministratore carica foto, pubblica e riapre i siti esistenti.
- **Il titolare modifica i contenuti, non il progetto.** Il server applica `applyOwnerEdits`: struttura, varianti, visibilità e stile vengono sempre da quanto salvato, anche se il client invia altro.
- **Migrazione.** I contenuti v1 vengono convertiti in v2 alla lettura e alla scrittura (`upgradeContent`), quindi i database esistenti continuano a funzionare.

## Conseguenze

- Le combinazioni possibili sono migliaia, e aggiungere un settore significa scrivere un esempio, non un template.
- Ogni nuovo tipo di blocco tocca quattro punti (schema, componente, editor, valori predefiniti); TypeScript segnala quelli mancanti.
- Lo schema è più grande: la validazione resta unica e condivisa, e i test controllano che ogni tipo di blocco creato dal configuratore sia valido per ogni settore.
