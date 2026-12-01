import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteEditor } from "@/components/editor/site-editor";
import { AdminHeader } from "@/components/platform/admin-header";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { canEditSite, findSiteById } from "@/lib/sites-repo";
import { publicSiteUrl } from "@/lib/urls";

export const metadata: Metadata = { title: "Modifica sito" };

export default function EditSitePage(props: PageProps<"/admin/sito/[id]">) {
  return (
    <Suspense fallback={<p className="p-8 text-ink-soft">Caricamento…</p>}>
      <Editor params={props.params} />
    </Suspense>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/sito/[id]">, "params">) {
  const { id } = await params;
  const user = await requireUser();
  const db = await getDb();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const site = await findSiteById(db, id);
  if (!site || !(await canEditSite(db, user.id, id, user.isPlatformAdmin))) notFound();

  return (
    <>
      <AdminHeader email={user.email}>
        <a href="/admin" className="hidden text-sm text-ink-soft hover:text-ink sm:inline">
          ← I tuoi siti
        </a>
      </AdminHeader>
      <SiteEditor
        siteId={site.id}
        initial={site.content}
        publicUrl={publicSiteUrl(site)}
        readOnly={site.isDemo && !user.isPlatformAdmin}
        studioUrl={user.isPlatformAdmin ? `/crea?site=${site.id}` : undefined}
      />
    </>
  );
}
