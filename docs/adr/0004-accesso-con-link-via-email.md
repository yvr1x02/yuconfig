# 0004 — Accesso al pannello con link via email

**Stato:** accettata · dicembre 2026

## Contesto

I titolari entrano raramente, spesso dal telefono, e dimenticano le password. Il pannello non ha registrazione pubblica: i siti li crea chi gestisce la piattaforma.

## Decisione

- Link monouso valido 15 minuti. Nel database si salva solo l'hash SHA-256 del token; lo stesso vale per le sessioni (cookie `httpOnly`, `SameSite=Lax`, 30 giorni).
- Il link apre una pagina con un pulsante: l'accesso avviene con un POST. Gli scanner delle email che aprono i link non consumano il token.
- Possono chiedere il link solo le email già collegate a un sito, più quelle in `ADMIN_EMAILS`. Il form risponde sempre allo stesso modo, così non rivela quali email esistono.
- Al massimo 3 link ogni 15 minuti per indirizzo.
- Ogni Server Action ricontrolla sessione e permessi sul sito, vicino ai dati.
- Un accesso demo con un clic fa provare il pannello sui siti dimostrativi; il server rifiuta i salvataggi sui siti demo a chi non è amministratore.

## Conseguenze

- In produzione serve un provider email (Resend). In sviluppo il link compare nel terminale.
- Niente OAuth o password da gestire, ma l'accesso dipende dalla casella email del titolare.
