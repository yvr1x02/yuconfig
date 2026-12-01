"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { DEMO_OWNER_EMAIL } from "@/db/seed";
import { consumeLoginToken, createSession, findUserByEmail, requestLoginToken } from "@/lib/auth-core";
import { getCurrentUser, requireUser, setSessionCookie, signOut } from "@/lib/auth";
import { demoPanelEnabled, env, isPlatformAdmin } from "@/lib/env";
import { sendLoginEmail } from "@/lib/mailer";
import { applyOwnerEdits } from "@/content/owner-edits";
import { RESERVED_SLUGS, siteContentSchema, slugSchema } from "@/content/schema";
import { upgradeContent } from "@/content/upgrade";
import {
  canEditSite,
  findSiteBySlugAnyState,
  createSite,
  findSiteById,
  SiteValidationError,
  updateSiteContent,
  validateContent,
} from "@/lib/sites-repo";
import { publicSiteUrl } from "@/lib/urls";
import { SITES_TAG, siteTag } from "@/lib/sites-cache";
import { storeImage, UploadError } from "@/lib/storage";

export type LoginState = { status: "idle" | "sent" | "error"; message?: string };

const emailSchema = z.email();

export async function requestLoginLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = emailSchema.safeParse(String(formData.get("email") ?? "").trim());
  if (!parsed.success) return { status: "error", message: "Scrivi un indirizzo email valido." };

  const db = await getDb();
  const result = await requestLoginToken(db, parsed.data, { isPlatformAdmin });
  if (result.status === "sent") {
    try {
      await sendLoginEmail(parsed.data, `${env.appUrl()}/admin/accedi?token=${encodeURIComponent(result.token)}`);
    } catch (error) {
      console.error(error);
      return { status: "error", message: "Non siamo riusciti a inviare l'email. Riprova tra poco." };
    }
  }
  // Same answer for every outcome: the form must not reveal which emails have an account.
  return { status: "sent" };
}

export async function signInWithToken(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const token = String(formData.get("token") ?? "");
  const session = token ? await consumeLoginToken(await getDb(), token) : null;
  if (!session) {
    return { status: "error", message: "Il link è scaduto o è già stato usato. Chiedine uno nuovo." };
  }
  await setSessionCookie(session.sessionToken, session.expiresAt);
  redirect("/admin");
}

/** Lets visitors explore the panel on the demo sites. Saving is blocked for demo sites. */
export async function signInAsDemo() {
  if (!demoPanelEnabled()) redirect("/admin/login");
  const db = await getDb();
  const user = await findUserByEmail(db, DEMO_OWNER_EMAIL);
  if (!user) redirect("/admin/login");
  const session = await createSession(db, user.id);
  await setSessionCookie(session.sessionToken, session.expiresAt);
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

export type SaveResult =
  | { ok: true; savedAt: string }
  | { ok: false; reason: "demo" | "forbidden" | "invalid" | "error"; issues?: { path: string; message: string }[] };

async function authorize(siteId: string) {
  const user = await requireUser();
  const db = await getDb();
  if (!z.uuid().safeParse(siteId).success) return { error: "forbidden" as const };
  const site = await findSiteById(db, siteId);
  if (!site || !(await canEditSite(db, user.id, siteId, user.isPlatformAdmin))) return { error: "forbidden" as const };
  // Demo sites are a public playground: only platform admins can really change them.
  if (site.isDemo && !user.isPlatformAdmin) return { error: "demo" as const };
  return { db, site, user };
}

export async function saveSite(siteId: string, content: unknown): Promise<SaveResult> {
  const auth = await authorize(siteId);
  if ("error" in auth) return { ok: false, reason: auth.error! };
  try {
    // Owners change content only; structure and style stay as the admin designed them.
    const next = auth.user.isPlatformAdmin ? content : applyOwnerEdits(auth.site.content, validateContent(content));
    await updateSiteContent(auth.db, siteId, next);
  } catch (error) {
    if (error instanceof SiteValidationError) return { ok: false, reason: "invalid", issues: error.issues };
    console.error(error);
    return { ok: false, reason: "error" };
  }
  updateTag(siteTag(siteId));
  updateTag(SITES_TAG);
  return { ok: true, savedAt: new Date().toISOString() };
}

export type UploadResult = { ok: true; url: string } | { ok: false; message: string };

/** `siteId` null = an image for a site not created yet (configurator, platform admins only). */
export async function uploadImage(siteId: string | null, formData: FormData): Promise<UploadResult> {
  if (siteId === null) {
    const user = await getCurrentUser();
    if (!user?.isPlatformAdmin) return { ok: false, message: "Solo gli amministratori possono caricare foto qui." };
  } else {
    const auth = await authorize(siteId);
    if ("error" in auth) {
      return {
        ok: false,
        message:
          auth.error === "demo"
            ? "Nel sito dimostrativo le foto non si possono caricare."
            : "Non hai accesso a questo sito.",
      };
    }
  }
  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false, message: "Nessun file selezionato." };
  try {
    return { ok: true, url: await storeImage(siteId ?? "bozze", file) };
  } catch (error) {
    if (error instanceof UploadError) return { ok: false, message: error.message };
    console.error(error);
    return { ok: false, message: "Caricamento non riuscito. Riprova." };
  }
}

export type CreateSiteResult =
  { ok: true; id: string; url: string } | { ok: false; message: string; issues?: { path: string; message: string }[] };

const createSiteInput = z.object({
  slug: z.string(),
  ownerEmail: z.email("Email del titolare non valida").optional(),
  domain: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/, "Dominio non valido")
    .optional(),
});

/** Publishes a site designed in the configurator. Platform admins only. */
export async function createSiteFromStudio(
  input: { slug: string; ownerEmail?: string; domain?: string },
  content: unknown,
): Promise<CreateSiteResult> {
  const user = await requireUser();
  if (!user.isPlatformAdmin) return { ok: false, message: "Solo gli amministratori possono creare siti." };
  const parsed = createSiteInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const contentCheck = siteContentSchema.safeParse(upgradeContent(content));
  if (!contentCheck.success) {
    return {
      ok: false,
      message: "Il sito ha dei campi da sistemare.",
      issues: contentCheck.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    };
  }
  try {
    const site = await createSite(await getDb(), { ...parsed.data, content: contentCheck.data });
    updateTag(SITES_TAG);
    return { ok: true, id: site.id, url: publicSiteUrl(site) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/unique|duplicate/i.test(message)) return { ok: false, message: "Esiste già un sito con questo indirizzo." };
    if (error instanceof z.ZodError) return { ok: false, message: error.issues[0].message };
    return { ok: false, message: message || "Creazione non riuscita." };
  }
}

/** Live check for the configurator's address field. */
export async function checkSlugAvailability(slug: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const parsed = slugSchema.safeParse(slug);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  if (RESERVED_SLUGS.has(parsed.data)) return { ok: false, message: "Questo indirizzo è riservato" };
  const taken = await findSiteBySlugAnyState(await getDb(), parsed.data);
  return taken ? { ok: false, message: "Già usato da un altro sito" } : { ok: true };
}
