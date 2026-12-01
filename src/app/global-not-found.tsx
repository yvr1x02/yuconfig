import Link from "next/link";
import type { Metadata } from "next";
import "@/styles/fonts";
import "@/styles/platform.css";

export const metadata: Metadata = { title: "Pagina non trovata · YuConfig" };

export default function GlobalNotFound() {
  return (
    <html lang="it">
      <body className="grid min-h-dvh place-items-center bg-paper p-8 text-center font-sans text-ink">
        <main className="space-y-4">
          <p className="text-sm tracking-[0.2em] text-ink-soft uppercase">404</p>
          <h1 className="font-display text-5xl">Qui non c&apos;è niente</h1>
          <p className="text-ink-soft">La pagina che cerchi non esiste o è stata spostata.</p>
          <Link href="/" className="inline-block rounded-full bg-enamel px-5 py-2.5 font-semibold text-paper">
            Torna alla home
          </Link>
        </main>
      </body>
    </html>
  );
}
