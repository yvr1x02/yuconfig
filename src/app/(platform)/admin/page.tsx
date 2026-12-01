import { Suspense } from "react";
import { AdminHeader } from "@/components/platform/admin-header";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { listEditableSites } from "@/lib/sites-repo";
import { publicSiteUrl } from "@/lib/urls";

export default function AdminHome() {
  return (
    <Suspense fallback={<p className="p-8 text-ink-soft">Caricamento…</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const user = await requireUser();
  const sites = await listEditableSites(await getDb(), user.id, user.isPlatformAdmin);

  return (
    <>
      <AdminHeader email={user.email} />
      <main className="mx-auto max-w-4xl px-5 py-12">
        <h1 className="font-display text-5xl">I tuoi siti</h1>
        {sites.length === 0 ? (
          <p className="mt-6 text-ink-soft">Non ci sono ancora siti collegati al tuo indirizzo.</p>
        ) : (
          <ul className="mt-8 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white">
            {sites.map((site) => (
              <li key={site.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <p className="text-lg font-semibold">{site.name}</p>
                  <p className="text-sm text-ink-soft">
                    {site.sector === "restaurant" ? "Ristorante" : "Negozio"}
                    {site.isDemo && " · dimostrativo"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={publicSiteUrl({ slug: site.slug, domain: null })}
                    className="rounded-full border border-ink/20 px-4 py-2 text-sm font-semibold hover:border-ink"
                    target="_blank"
                    rel="noopener"
                  >
                    Vedi il sito
                  </a>
                  <a
                    href={`/admin/sito/${site.id}`}
                    className="rounded-full bg-enamel px-4 py-2 text-sm font-semibold text-paper hover:bg-enamel-deep"
                  >
                    Modifica
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
