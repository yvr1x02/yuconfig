"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { createSiteFromStudio, saveSite } from "@/app/(platform)/admin/actions";
import { DeviceToggle, PreviewFrame, type Device } from "@/components/configurator/preview-frame";
import { AddressFields, ClosuresEditor, ContactFields, FoodFields, HoursEditor } from "@/components/editor/business";
import { UploadContext } from "@/components/editor/image-field";
import { Logo } from "@/components/platform/logo";
import { SiteView } from "@/components/site/site-view";
import { buttonClass, Fieldset, inputClass, TextField } from "@/components/ui/form";
import { starterFor } from "@/content/block-factory";
import { DEMO_SITES } from "@/content/demo";
import { slugify } from "@/content/presets";
import { SECTORS, siteContentSchema, type Locale, type Sector, type SiteContent } from "@/content/schema";
import { SECTOR_LIST, SECTORS_BY_ID } from "@/content/sectors";
import { upgradeContent } from "@/content/upgrade";
import { BlocksPanel } from "./blocks-panel";
import { StyleEditor } from "./style-editor";

const STORAGE_KEY = "yuconfig:studio:v2";
type Tab = "page" | "style" | "business" | "start";

function loadDraft(): SiteContent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = upgradeContent(JSON.parse(raw));
    const parsed = siteContentSchema.safeParse(data);
    if (parsed.success) return parsed.data;
    // Keep drafts with half-typed values, drop structurally broken ones.
    const structural = parsed.error.issues.some((i) => i.code === "invalid_type" || i.code === "invalid_union");
    return structural ? null : (data as SiteContent);
  } catch {
    return null;
  }
}

export type StudioProps = {
  isAdmin: boolean;
  contactUrl?: string;
  /** Editing an existing site (admins only). */
  site?: { id: string; slug: string; url: string; content: SiteContent };
};

/**
 * The configurator: compose the page from blocks, pick the style, fill in the
 * business details and see the real site update live. Admins publish from here;
 * everyone else can try it and download the configuration.
 */
export function Studio({ isAdmin, contactUrl, site }: StudioProps) {
  const [draft, setDraft] = useState<SiteContent>(() => site?.content ?? starterFor("restaurant"));
  const [saved, setSaved] = useState<SiteContent | undefined>(site?.content);
  const [tab, setTab] = useState<Tab>("page");
  const [selectedId, setSelectedId] = useState<string>();
  const [device, setDevice] = useState<Device>("desktop");
  const [locale, setLocale] = useState<Locale>("it");
  const [loaded, setLoaded] = useState(Boolean(site));

  useEffect(() => {
    if (site) return;
    const restored = loadDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
    if (restored) setDraft(restored);
    setLoaded(true);
  }, [site]);

  useEffect(() => {
    if (!loaded || site) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Private mode or full storage: the configurator still works, it just won't remember.
    }
  }, [draft, loaded, site]);

  const update = useCallback((fn: (d: SiteContent) => SiteContent) => setDraft((d) => fn(d)), []);

  const validation = useMemo(() => siteContentSchema.safeParse(draft), [draft]);
  const errors = useMemo(() => {
    const map: Record<string, string> = {};
    if (!validation.success) for (const issue of validation.error.issues) map[issue.path.join(".")] ??= issue.message;
    return map;
  }, [validation]);
  const errorCount = Object.keys(errors).length;
  const businessErrors = Object.keys(errors).filter((p) => !p.startsWith("blocks")).length;
  const pageErrors = errorCount - businessErrors;

  const select = useCallback((id: string | undefined) => {
    setSelectedId(id);
    if (id) setTab("page");
  }, []);

  // Bring the selected section into view in the preview.
  useEffect(() => {
    if (!selectedId) return;
    document
      .querySelector(`[data-block="${CSS.escape(selectedId)}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedId]);

  const tabs: { id: Tab; label: string; badge?: number }[] = [
    { id: "page", label: "Pagina", badge: pageErrors },
    { id: "style", label: "Stile" },
    { id: "business", label: "Attività", badge: businessErrors },
    ...(site ? [] : [{ id: "start" as const, label: "Nuovo" }]),
  ];

  return (
    <UploadContext.Provider value={{ siteId: site?.id ?? null, canUpload: isAdmin }}>
      <div className="min-h-dvh lg:grid lg:grid-cols-[27rem_1fr]">
        <aside className="flex flex-col border-b border-ink/10 bg-paper lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
          <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-3">
            <Link href="/" aria-label="Torna alla home di YuConfig">
              <Logo />
            </Link>
            <span className="truncate text-sm text-ink-soft">
              {site ? `Stai modificando ${site.slug}` : isAdmin ? "Nuovo sito" : "Prova"}
            </span>
          </div>
          <div role="tablist" aria-label="Configuratore" className="flex gap-1 border-b border-ink/10 px-3">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => {
                  setTab(t.id);
                  if (t.id !== "page") setSelectedId(undefined);
                }}
                className={`-mb-px border-b-2 px-3 py-2.5 text-sm font-medium ${tab === t.id ? "border-enamel text-ink" : "border-transparent text-ink-soft hover:text-ink"}`}
              >
                {t.label}
                {Boolean(t.badge) && (
                  <span className="ml-1.5 rounded-full bg-alert px-1.5 text-[0.7rem] text-white">{t.badge}</span>
                )}
              </button>
            ))}
          </div>

          <div role="tabpanel" className="flex-1 overflow-y-auto p-5">
            {tab === "page" && (
              <BlocksPanel draft={draft} update={update} selectedId={selectedId} onSelect={select} errors={errors} />
            )}
            {tab === "style" && <StyleEditor draft={draft} update={update} />}
            {tab === "business" && <BusinessPanel draft={draft} update={update} errors={errors} />}
            {tab === "start" && (
              <StartPanel
                onPick={(content) => {
                  setDraft(structuredClone(content));
                  setSelectedId(undefined);
                  setTab("page");
                }}
              />
            )}
          </div>

          <PublishBar
            draft={draft}
            valid={validation.success}
            errorCount={errorCount}
            isAdmin={isAdmin}
            contactUrl={contactUrl}
            site={site}
            dirty={saved ? JSON.stringify(saved) !== JSON.stringify(draft) : true}
            onSaved={(content) => setSaved(content)}
          />
        </aside>

        <section aria-label="Anteprima" className="min-w-0 bg-paper-deep/60 p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-soft">Anteprima dal vivo · clicca una sezione per modificarla</p>
            <DeviceToggle device={device} onChange={setDevice} />
          </div>
          <PreviewFrame device={device} height={860}>
            <SiteView
              content={draft}
              locale={locale}
              onLocaleChange={setLocale}
              editor={{ selectedId, onSelect: select }}
            />
          </PreviewFrame>
        </section>
      </div>
    </UploadContext.Provider>
  );
}

function BusinessPanel({
  draft,
  update,
  errors,
}: {
  draft: SiteContent;
  update: (fn: (d: SiteContent) => SiteContent) => void;
  errors: Record<string, string>;
}) {
  const bilingual = draft.locales.includes("en");
  return (
    <div className="space-y-8">
      <Fieldset legend="Attività">
        <TextField
          label="Nome"
          value={draft.name}
          maxLength={80}
          error={errors["name"]}
          onChange={(name) => update((d) => ({ ...d, name }))}
        />
        <label className="block space-y-1.5">
          <span className="block text-sm font-medium">Tipo di attività</span>
          <select
            value={draft.sector}
            onChange={(e) => update((d) => ({ ...d, sector: e.target.value as Sector }))}
            className={inputClass}
          >
            {SECTOR_LIST.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <span className="block text-xs text-ink-soft">
            Cambia i titoli predefiniti, il pulsante di prenotazione e i dati per Google.
          </span>
        </label>
        <label className="flex items-start gap-3 rounded-xl border border-ink/15 bg-white p-3">
          <input
            type="checkbox"
            className="mt-1 size-4 accent-enamel"
            checked={bilingual}
            onChange={(e) => update((d) => ({ ...d, locales: e.target.checked ? ["it", "en"] : ["it"] }))}
          />
          <span>
            <span className="block font-medium">Versione in inglese</span>
            <span className="block text-xs text-ink-soft">Dove manca un testo inglese si vede l&apos;italiano.</span>
          </span>
        </label>
      </Fieldset>
      <AddressFields draft={draft} update={update} errors={errors} />
      <ContactFields draft={draft} update={update} errors={errors} />
      <FoodFields draft={draft} update={update} errors={errors} />
      <HoursEditor draft={draft} update={update} errors={errors} />
      <ClosuresEditor draft={draft} update={update} errors={errors} bilingual={bilingual} />
    </div>
  );
}

function StartPanel({ onPick }: { onPick: (content: SiteContent) => void }) {
  const confirmPick = (content: SiteContent) => {
    if (confirm("Ricominciare da qui? Il sito che stai componendo verrà sostituito.")) onPick(content);
  };
  return (
    <div className="space-y-8">
      <Fieldset legend="Parti da un tipo di attività">
        <div className="grid grid-cols-2 gap-2">
          {SECTORS.map((sector) => (
            <button
              key={sector}
              type="button"
              className="rounded-xl border border-ink/15 bg-white p-3 text-left transition-colors hover:border-enamel"
              onClick={() => confirmPick(starterFor(sector))}
            >
              <span className="block font-semibold">{SECTORS_BY_ID[sector].label}</span>
              <span className="block text-xs text-ink-soft">{SECTORS_BY_ID[sector].description}</span>
            </button>
          ))}
        </div>
      </Fieldset>
      <Fieldset legend="Oppure da un esempio">
        <ul className="space-y-1.5">
          {DEMO_SITES.map((d) => (
            <li key={d.slug}>
              <button
                type="button"
                className="flex w-full items-center justify-between rounded-xl border border-ink/10 bg-white px-3 py-2 text-left hover:border-enamel"
                onClick={() => confirmPick(d.content)}
              >
                <span className="font-medium">{d.content.name}</span>
                <span className="text-xs text-ink-soft">{SECTORS_BY_ID[d.content.sector].label}</span>
              </button>
            </li>
          ))}
        </ul>
      </Fieldset>
    </div>
  );
}

function PublishBar({
  draft,
  valid,
  errorCount,
  isAdmin,
  contactUrl,
  site,
  dirty,
  onSaved,
}: {
  draft: SiteContent;
  valid: boolean;
  errorCount: number;
  isAdmin: boolean;
  contactUrl?: string;
  site?: StudioProps["site"];
  dirty: boolean;
  onSaved: (content: SiteContent) => void;
}) {
  const [creating, setCreating] = useState(false);
  const [slug, setSlug] = useState("");
  const [owner, setOwner] = useState("");
  const [domain, setDomain] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string; href?: string; edit?: string }>();
  const [pending, start] = useTransition();

  function download() {
    const blob = new Blob([JSON.stringify({ slug: slugify(draft.name), content: draft }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugify(draft.name) || "sito"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-3 border-t border-ink/10 bg-paper p-4">
      {errorCount > 0 && (
        <p role="alert" className="text-sm text-alert">
          {errorCount === 1 ? "Un campo da sistemare" : `${errorCount} campi da sistemare`} (segnati in rosso).
        </p>
      )}
      {message && (
        <p role="status" className={`text-sm ${message.kind === "ok" ? "text-enamel" : "text-alert"}`}>
          {message.text}{" "}
          {message.href && (
            <a href={message.href} target="_blank" rel="noopener" className="font-semibold underline">
              Apri il sito
            </a>
          )}
          {message.edit && (
            <>
              {" · "}
              <a href={message.edit} className="font-semibold underline">
                Continua a modificarlo
              </a>
            </>
          )}
        </p>
      )}

      {isAdmin && creating && !site && (
        <form
          className="space-y-3 rounded-xl border border-ink/10 bg-white p-3"
          onSubmit={(e) => {
            e.preventDefault();
            setMessage(undefined);
            start(async () => {
              const result = await createSiteFromStudio(
                {
                  slug: slug || slugify(draft.name),
                  ownerEmail: owner.trim() || undefined,
                  domain: domain.trim() || undefined,
                },
                draft,
              );
              if (result.ok) {
                setMessage({
                  kind: "ok",
                  text: "Sito creato e online.",
                  href: result.url,
                  edit: `/crea?site=${result.id}`,
                });
                setCreating(false);
              } else {
                setMessage({ kind: "error", text: result.message });
              }
            });
          }}
        >
          <TextField
            label="Indirizzo (slug)"
            value={slug}
            placeholder={slugify(draft.name)}
            onChange={(v) => setSlug(slugify(v))}
            hint="Diventa nome.tuodominio.it oppure /s/nome"
          />
          <TextField
            label="Email del titolare (facoltativa)"
            type="email"
            value={owner}
            onChange={setOwner}
            hint="Potrà entrare nel pannello e modificare i contenuti."
          />
          <TextField
            label="Dominio proprio (facoltativo)"
            value={domain}
            placeholder="trattoriarossi.it"
            onChange={setDomain}
          />
          <div className="flex gap-2">
            <button type="submit" className={buttonClass.primary} disabled={pending || !valid}>
              {pending ? "Pubblicazione…" : "Pubblica"}
            </button>
            <button type="button" className={buttonClass.ghost} onClick={() => setCreating(false)}>
              Annulla
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {isAdmin && site && (
          <button
            type="button"
            className={buttonClass.primary}
            disabled={pending || !valid || !dirty}
            onClick={() =>
              start(async () => {
                setMessage(undefined);
                const result = await saveSite(site.id, draft);
                if (result.ok) {
                  onSaved(draft);
                  setMessage({ kind: "ok", text: "Salvato: il sito è già aggiornato.", href: site.url });
                } else {
                  setMessage({
                    kind: "error",
                    text: result.reason === "invalid" ? "Alcuni campi non vanno bene." : "Salvataggio non riuscito.",
                  });
                }
              })
            }
          >
            {pending ? "Salvataggio…" : dirty ? "Salva e pubblica" : "Salvato"}
          </button>
        )}
        {isAdmin && !site && !creating && (
          <button type="button" className={buttonClass.primary} disabled={!valid} onClick={() => setCreating(true)}>
            Crea sito
          </button>
        )}
        {!isAdmin && contactUrl && (
          <a href={contactUrl} className={buttonClass.primary}>
            Voglio un sito così
          </a>
        )}
        <button type="button" className={buttonClass.ghost} disabled={!valid} onClick={download}>
          Scarica JSON
        </button>
        {isAdmin && site && (
          <a href="/admin" className={buttonClass.ghost}>
            Tutti i siti
          </a>
        )}
      </div>
    </div>
  );
}
