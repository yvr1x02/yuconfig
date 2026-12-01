import Link from "next/link";
import { Logo } from "@/components/platform/logo";
import { SiteView } from "@/components/site/site-view";
import { DEMO_SITES } from "@/content/demo";
import { SECTORS_BY_ID } from "@/content/sectors";
import { FONT_PAIRS_BY_ID, resolveColors } from "@/content/style";
import { env } from "@/lib/env";

const FEATURES = [
  {
    title: "“Aperto ora”, sempre giusto",
    body: "Gli orari si calcolano sul fuso di Roma, anche per chi chiude dopo mezzanotte. Le chiusure straordinarie compaiono da sole in cima al sito.",
  },
  {
    title: "Una pagina a blocchi",
    body: "Apertura, menù, prodotti, servizi, galleria, recensioni, avvisi: si aggiungono, si riordinano e ognuno ha le sue varianti.",
  },
  {
    title: "Lo stile del cliente",
    body: "Palette pronte o il colore del marchio, con il contrasto corretto in automatico. Caratteri, angoli e spazi a scelta.",
  },
  {
    title: "Menù con allergeni",
    body: "Piatti, prezzi e i 14 allergeni di legge. Listini con durata per saloni e artigiani, vetrine con foto per i negozi.",
  },
  {
    title: "Italiano e inglese",
    body: "Ogni testo ha la sua versione inglese, per i turisti. Se manca, il sito mostra l'italiano.",
  },
  {
    title: "Si aggiorna dal telefono",
    body: "Il titolare entra con un link via email, senza password, e cambia orari, piatti e foto in un minuto.",
  },
  {
    title: "Trovati su Google",
    body: "Dati strutturati per ristoranti e negozi, sitemap e anteprime per i link condivisi.",
  },
  {
    title: "Veloce anche in campagna",
    body: "Pagine pronte in cache e aggiornate solo quando cambia qualcosa. Nessun plugin, nessun tema da aggiornare.",
  },
];

export default function HomePage() {
  const contactUrl = env.contactUrl();
  const [hero] = DEMO_SITES;

  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-6">
        <Link href="/" aria-label="YuConfig, home">
          <Logo />
        </Link>
        <nav aria-label="Principale" className="flex items-center gap-5 text-sm">
          <a href="#esempi" className="hidden text-ink-soft hover:text-ink sm:inline">
            Esempi
          </a>
          <a href="#come-funziona" className="hidden text-ink-soft hover:text-ink sm:inline">
            Come funziona
          </a>
          <Link href="/admin" className="text-ink-soft hover:text-ink">
            Accedi
          </Link>
          <Link href="/crea" className="rounded-full bg-ink px-4 py-2 font-semibold text-paper hover:bg-enamel">
            Configuratore
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-12 px-5 pt-10 pb-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:pt-16">
          <div className="space-y-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-3 py-1 text-sm text-ink-soft">
              <span className="size-2 rounded-full bg-brass" aria-hidden />
              Ristoranti, bar, negozi, saloni, B&amp;B, artigiani
            </p>
            <h1 className="font-display text-6xl leading-[0.95] tracking-tight sm:text-7xl">
              Il sito della tua attività, <em className="text-enamel">acceso</em> in una settimana.
            </h1>
            <p className="max-w-lg text-lg text-ink-soft">
              Sezioni da comporre, otto palette, otto coppie di caratteri. Menù, listini, orari con “aperto ora”,
              italiano e inglese, e un pannello per aggiornarlo da soli, dal telefono.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/crea"
                className="rounded-full bg-enamel px-6 py-3 font-semibold text-paper transition-colors hover:bg-enamel-deep"
              >
                Prova il configuratore
              </Link>
              <a
                href="#esempi"
                className="rounded-full border border-ink/20 px-6 py-3 font-semibold transition-colors hover:border-ink"
              >
                Guarda gli esempi
              </a>
            </div>
          </div>

          {/* A real template, scaled down: what you see is what the client gets. */}
          <div className="relative" aria-hidden>
            <div className="absolute -inset-4 -z-10 rotate-2 rounded-[2rem] bg-paper-deep" />
            <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_40px_80px_-40px_rgb(26_26_23/0.45)]">
              <div className="flex items-center gap-1.5 border-b border-ink/10 bg-paper px-4 py-2.5">
                <span className="size-2.5 rounded-full bg-ink/15" />
                <span className="size-2.5 rounded-full bg-ink/15" />
                <span className="size-2.5 rounded-full bg-ink/15" />
                <span className="ml-3 truncate rounded-full bg-white px-3 py-0.5 text-xs text-ink-soft">
                  {hero.slug}.yuconfig.it
                </span>
              </div>
              <div className="pointer-events-none relative h-[26rem] overflow-hidden select-none" inert>
                <div className="absolute top-0 left-0 w-[200%] origin-top-left scale-50">
                  <SiteView content={hero.content} locale="it" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="esempi" className="scroll-mt-8 border-y border-ink/10 bg-paper-deep/60">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-5xl">Sette siti di prova</h2>
              <p className="max-w-sm text-ink-soft">
                Attività inventate, siti veri: aprili dal telefono e prova il pulsante per chiamare.
              </p>
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {DEMO_SITES.map(({ slug, content }) => {
                const colors = resolveColors(content.style);
                const fonts = FONT_PAIRS_BY_ID[content.style.fonts];
                return (
                  <li key={slug}>
                    <a
                      href={`/s/${slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-paper transition-transform hover:-translate-y-1"
                    >
                      <div className="flex h-28 items-end p-4" style={{ background: colors.bg }}>
                        <span
                          className="text-2xl leading-tight"
                          style={{ fontFamily: fonts.display, fontWeight: fonts.displayWeight, color: colors.ink }}
                        >
                          {content.name}
                        </span>
                      </div>
                      <div className="flex h-2">
                        {[colors.accent, colors.ink, colors.line].map((c) => (
                          <span key={c} className="flex-1" style={{ background: c }} />
                        ))}
                      </div>
                      <div className="flex flex-1 items-center justify-between p-4 text-sm">
                        <span>
                          <strong>{SECTORS_BY_ID[content.sector].label}</strong>
                        </span>
                        <span aria-hidden className="transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="max-w-2xl font-display text-5xl">Le cose che chiedono i clienti, già fatte.</h2>
          <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <li key={f.title} className="border-t border-ink/15 pt-5">
                <span className="font-display text-xl text-enamel">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-ink-soft">{f.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="come-funziona" className="scroll-mt-8 bg-enamel text-paper">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[1fr_2fr]">
            <h2 className="font-display text-5xl">Come funziona</h2>
            <ol className="grid gap-8 sm:grid-cols-3">
              {[
                [
                  "Scegli lo stile",
                  "Nel configuratore provi settore, stile e testi e vedi subito il sito, su telefono e computer.",
                ],
                [
                  "Mettiamo i contenuti",
                  "Menù, foto, orari e contatti vanno online sul tuo indirizzo, con i dati per Google.",
                ],
                ["Lo aggiorni tu", "Ferie, piatto del giorno, nuovi prodotti: dal pannello, con un link via email."],
              ].map(([title, body], i) => (
                <li key={title} className="space-y-2">
                  <span className="grid size-10 place-items-center rounded-full border border-brass font-display text-xl text-paper">
                    {i + 1}
                  </span>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="text-paper/75">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-24 text-center">
          <h2 className="font-display text-5xl">Come starebbe il tuo sito?</h2>
          <p className="mx-auto mt-4 max-w-md text-ink-soft">Due minuti nel configuratore, senza registrarti.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/crea" className="rounded-full bg-ink px-6 py-3 font-semibold text-paper hover:bg-enamel">
              Apri il configuratore
            </Link>
            {contactUrl && (
              <a
                href={contactUrl}
                className="rounded-full border border-ink/20 px-6 py-3 font-semibold hover:border-ink"
              >
                Parliamone
              </a>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-ink/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-ink-soft">
          <Logo className="text-ink" />
          <p>Starter kit per siti di attività locali · Next.js, Postgres, Vercel</p>
        </div>
      </footer>
    </>
  );
}
