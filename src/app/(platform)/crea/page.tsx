import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Studio } from "@/components/studio/studio";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { env } from "@/lib/env";
import { findSiteById } from "@/lib/sites-repo";
import { publicSiteUrl } from "@/lib/urls";

export const metadata: Metadata = {
  title: "Configuratore",
  description: "Componi il sito di un'attività a blocchi, scegli lo stile e guardalo dal vivo su telefono e computer.",
};

export default function CreaPage(props: PageProps<"/crea">) {
  return (
    <Suspense fallback={<p className="p-8 text-ink-soft">Caricamento del configuratore…</p>}>
      <StudioLoader searchParams={props.searchParams} />
    </Suspense>
  );
}

async function StudioLoader({ searchParams }: Pick<PageProps<"/crea">, "searchParams">) {
  const [{ site: siteId }, user] = await Promise.all([searchParams, getCurrentUser()]);
  const isAdmin = Boolean(user?.isPlatformAdmin);

  if (typeof siteId === "string" && siteId) {
    // Editing an existing site's structure and style is an admin task.
    if (!isAdmin || !/^[0-9a-f-]{36}$/i.test(siteId)) notFound();
    const site = await findSiteById(await getDb(), siteId);
    if (!site) notFound();
    return <Studio isAdmin site={{ id: site.id, slug: site.slug, url: publicSiteUrl(site), content: site.content }} />;
  }

  return <Studio isAdmin={isAdmin} contactUrl={env.contactUrl()} />;
}
