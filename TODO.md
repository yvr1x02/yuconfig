# TODO — YuConfig

## Messa online (Vercel + Neon + Resend)

Il codice è pronto: a ogni build `pnpm db:prepare` applica le migrazioni e, su un database vuoto, inserisce i siti demo. Restano solo i passi sugli account.

### 0. Sul PC Windows

- [ ] Node 22 installato (`node -v`), poi `corepack enable`
- [ ] `git clone https://github.com/yvr1x02/yuconfig.git` e `cd yuconfig`
- [ ] Email dei commit per questo repo: `git config user.email "yuriimpellizzeri02@gmail.com"`
- [ ] `pnpm install` e `pnpm dev` per controllare che parta (http://localhost:3000)

### 1. Resend (email di accesso al pannello)

- [ ] Registrati su **resend.com** con **yuri.impellizzeri.dev@gmail.com**
- [ ] API Keys → Create API Key → copiala (va solo su Vercel, non nel repo né in chat)
- Senza un dominio verificato, Resend consegna **solo** all'indirizzo con cui ti sei registrato: per questo `ADMIN_EMAILS` deve essere lo stesso.

### 2. Progetto su Vercel

- [ ] **vercel.com/new** → importa `yvr1x02/yuconfig` (l'account Vercel deve vedere il repo GitHub `yvr1x02`)
- [ ] Prima di Deploy, in **Environment Variables**:

| Nome             | Valore                             |
| ---------------- | ---------------------------------- |
| `APP_URL`        | `https://yuconfig.vercel.app`      |
| `ADMIN_EMAILS`   | `yuri.impellizzeri.dev@gmail.com`  |
| `RESEND_API_KEY` | la chiave di Resend                |
| `MAIL_FROM`      | `YuConfig <onboarding@resend.dev>` |

- [ ] Deploy (il primo può fallire: il database non c'è ancora, è normale)
- [ ] Se l'indirizzo assegnato non è `yuconfig.vercel.app`, correggi `APP_URL`

### 3. Database e foto

- [ ] Progetto Vercel → **Storage** → Create Database → **Neon** → collegalo con tutti gli ambienti (aggiunge `DATABASE_URL`)
- [ ] Facoltativo: **Storage** → **Blob** → collegalo (aggiunge `BLOB_READ_WRITE_TOKEN`, serve per caricare foto)
- [ ] **Deployments** → "⋯" sull'ultimo → **Redeploy**
- [ ] Nei log della build deve comparire `[db:prepare] Database pronto.`

### 4. Controlli sul sito online

- [ ] Home e i 7 siti demo (`/s/mulino-vecchio`, `/s/ciocca`, …)
- [ ] `/crea` funziona anche senza accesso
- [ ] `/admin/login` con `yuri.impellizzeri.dev@gmail.com` → arriva l'email → si entra → in `/crea` c'è "Crea sito"
- [ ] Pulsante IT/EN su un sito demo
- [ ] CI verde su GitHub (scheda Actions)

## Dopo

- [ ] Link della demo in `docs/portfolio.md` e nel README
- [ ] Pagina del progetto nel portfolio (testi in `docs/portfolio.md`, il "Personal comment" da riscrivere)
- [ ] Foto vere nei siti demo al posto delle illustrazioni
- [ ] Miniature delle varianti nel configuratore
- [ ] Analisi di un sito demo con YuSure e correzioni (storia "prima e dopo" per il portfolio)
