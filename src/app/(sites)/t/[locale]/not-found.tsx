import Link from "next/link";
export default function SiteNotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-stone-50 p-8 text-center font-sans text-stone-800">
      <div className="space-y-3">
        <p className="text-sm tracking-widest text-stone-500 uppercase">404</p>
        <h1 className="text-3xl font-semibold">Questa pagina non esiste</h1>
        <p className="text-stone-600">Controlla l&apos;indirizzo, oppure torna alla pagina principale.</p>
        <Link href="/" className="inline-block rounded-full bg-stone-900 px-5 py-2.5 text-white">
          Torna all&apos;inizio
        </Link>
      </div>
    </main>
  );
}
