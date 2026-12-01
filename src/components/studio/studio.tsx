"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { checkSlugAvailability, createSiteFromStudio, saveSite } from "@/app/(platform)/admin/actions";
import { DeviceToggle, PreviewFrame, type Device } from "@/components/configurator/preview-frame";
import { AddressFields, ClosuresEditor, ContactFields, FoodFields, HoursEditor } from "@/components/editor/business";
import { UploadContext } from "@/components/editor/image-field";
import { useHistory } from "@/components/editor/use-history";
import { duplicateBlock } from "@/content/block-factory";
import { Logo } from "@/components/platform/logo";
import { SiteView, type BlockAction } from "@/components/site/site-view";
import { buttonClass, Fieldset, inputClass, TextField } from "@/components/ui/form";
import { starterFor } from "@/content/block-factory";
import { DEMO_SITES } from "@/content/demo";
import { slugify } from "@/content/presets";
import { SECTORS, siteContentSchema, type Locale, type Sector, type SiteContent } from "@/content/schema";
import { SECTOR_LIST, SECTORS_BY_ID } from "@/content/sectors";
import { upgradeContent } from "@/content/upgrade";
import { blockName, BlocksPanel } from "./blocks-panel";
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
  const history = useHistory<SiteContent>(() => site?.content ?? starterFor("restaurant"));
  const draft = history.value;
  const [saved, setSaved] = useState<SiteContent | undefined>(site?.content);
  const [tab, setTab] = useState<Tab>("page");
  const [selectedId, setSelectedId] = useState<string>();
  const [device, setDevice] = useState<Device>("desktop");
  const [locale, setLocale] = useState<Locale>("it");
  const [loaded, setLoaded] = useState(Boolean(site));
  const [hoveredId, setHoveredId] = useState<string>();
  const [insertAt, setInsertAt] = useState<number | null>(null);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");

  useEffect(() => {
    if (site) return;
    const restored = loadDraft();
    if (restored) history.reset(restored);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, [site]);

  useEffect(() => {
    if (!loaded || site) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Private mode or full storage: the configurator still works, it just won't remember.
    }
  }, [draft, loaded, site]);

  const { set: setHistory, undo, redo } = history;
  /** Typing and other content edits: merged into one undo step while they keep coming. */
  const update = useCallback((fn: (d: SiteContent) => SiteContent) => setHistory(fn, "edit"), [setHistory]);
  /** Structural changes: always their own undo step. */
  const commit = useCallback((fn: (d: SiteContent) => SiteContent) => setHistory(fn), [setHistory]);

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
    setInsertAt(null);
    if (id) {
      setTab("page");
      setMobileView("edit");
    }
  }, []);

  const blockAction = useCallback(
    (id: string, action: BlockAction) => {
      const index = draft.blocks.findIndex((b) => b.id === id);
      if (index < 0) return;
      const block = draft.blocks[index];
      switch (action) {
        case "up":
        case "down": {
          const target = index + (action === "up" ? -1 : 1);
          if (target < 0 || target >= draft.blocks.length) return;
          commit((d) => {
            const blocks = [...d.blocks];
            [blocks[index], blocks[target]] = [blocks[target], blocks[index]];
            return { ...d, blocks };
          });
          return;
        }
        case "duplicate": {
          const copy = duplicateBlock(block, draft.blocks);
          commit((d) => ({ ...d, blocks: [...d.blocks.slice(0, index + 1), copy, ...d.blocks.slice(index + 1)] }));
          setSelectedId(copy.id);
          return;
        }
        case "hide":
          commit((d) => ({ ...d, blocks: d.blocks.map((b) => (b.id === id ? { ...b, hidden: true } : b)) }));
          setSelectedId(undefined);
          return;
        case "delete":
          if (block.type === "hero" && draft.blocks.filter((b) => b.type === "hero").length === 1) {
            alert("Serve almeno una sezione di apertura.");
            return;
          }
          if (!confirm(`Eliminare la sezione “${blockName(block, draft)}”? Puoi sempre annullare.`)) return;
          commit((d) => ({ ...d, blocks: d.blocks.filter((b) => b.id !== id) }));
          setSelectedId(undefined);
          return;
        case "add-below":
          setSelectedId(undefined);
          setTab("page");
          setInsertAt(index + 1);
          setMobileView("edit");
          return;
      }
    },
    [draft, commit],
  );

  // Keyboard: undo / redo everywhere, Esc to go back to the list.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if (e.key === "Escape") {
        setSelectedId(undefined);
        setInsertAt(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const dirty = saved ? JSON.stringify(saved) !== JSON.stringify(draft) : true;

  // Editing a live site: warn before leaving with unsaved changes.
  useEffect(() => {
    if (!site || !dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [site, dirty]);

  /** Open the place of the first error and focus the field. */
  const goToFirstError = useCallback(() => {
    const first = Object.keys(errors)[0];
    if (!first) return;
    const match = first.match(/^blocks\.(\d+)/);
    if (match) {
      const block = draft.blocks[Number(match[1])];
      if (block) select(block.id);
    } else {
      setSelectedId(undefined);
      setTab("business");
      setMobileView("edit");
    }
    setTimeout(() => {
      const field = document.querySelector<HTMLElement>('aside [aria-invalid="true"]');
      field?.scrollIntoView({ behavior: "smooth", block: "center" });
      field?.focus({ preventScroll: true });
    }, 120);
  }, [errors, draft.blocks, select]);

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
      <div className="min-h-dvh pb-16 lg:grid lg:grid-cols-[27rem_1fr] lg:pb-0">
        <aside
          className={`${mobileView === "preview" ? "hidden" : "flex"} min-h-dvh flex-col bg-paper lg:sticky lg:top-0 lg:flex lg:h-dvh lg:min-h-0 lg:border-r lg:border-ink/10`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-3">
            <Link href="/" aria-label="Torna alla home di YuConfig">
              <Logo />
            </Link>
            <div className="flex items-center gap-1">
              <button
                type="button"
                className={buttonClass.ghost}
                onClick={undo}
                disabled={!history.canUndo}
                aria-label="Annulla"
                title="Annulla (⌘/Ctrl Z)"
              >
                ↶
              </button>
              <button
                type="button"
                className={buttonClass.ghost}
                onClick={redo}
                disabled={!history.canRedo}
                aria-label="Ripeti"
                title="Ripeti (⌘/Ctrl ⇧ Z)"
              >
                ↷
              </button>
              <span className="ml-2 max-w-40 truncate text-sm text-ink-soft">
                {site ? site.slug : isAdmin ? "Nuovo sito" : "Prova"}
              </span>
            </div>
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
                  setInsertAt(null);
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
              <BlocksPanel
                draft={draft}
                update={update}
                commit={commit}
                selectedId={selectedId}
                onSelect={select}
                onHover={setHoveredId}
                insertAt={insertAt}
                setInsertAt={setInsertAt}
                errors={errors}
              />
            )}
            {tab === "style" && <StyleEditor draft={draft} update={update} />}
            {tab === "business" && <BusinessPanel draft={draft} update={update} errors={errors} />}
            {tab === "start" && (
              <StartPanel
                onPick={(content) => {
                  commit(() => structuredClone(content));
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
            dirty={dirty}
            onSaved={(content) => setSaved(content)}
            onShowErrors={goToFirstError}
          />
        </aside>

        <section
          aria-label="Anteprima"
          className={`${mobileView === "edit" ? "hidden" : "block"} min-w-0 bg-paper-deep/60 p-4 sm:p-6 lg:block`}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-soft">Anteprima dal vivo · clicca una sezione per modificarla</p>
            <DeviceToggle device={device} onChange={setDevice} />
          </div>
          <PreviewFrame device={device} height={860}>
            <SiteView
              content={draft}
              locale={locale}
              onLocaleChange={setLocale}
              editor={{ selectedId, hoveredId, onSelect: select, onAction: blockAction }}
            />
          </PreviewFrame>
        </section>

        {/* Small screens: switch between the editor and the preview. */}
        <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center border-t border-ink/10 bg-paper/95 p-2 backdrop-blur lg:hidden">
          <div
            role="tablist"
            aria-label="Vista"
            className="inline-flex rounded-full border border-ink/15 bg-white p-0.5 text-sm"
          >
            {(["edit", "preview"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={mobileView === v}
                onClick={() => setMobileView(v)}
                className={`rounded-full px-5 py-2 font-medium ${mobileView === v ? "bg-ink text-paper" : "text-ink-soft"}`}
              >
                {v === "edit" ? "Modifica" : "Anteprima"}
              </button>
            ))}
          </div>
        </div>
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

type SlugStatus = { state: "idle" | "checking" | "ok" | "error"; message?: string };

function PublishBar({
  draft,
  valid,
  errorCount,
  isAdmin,
  contactUrl,
  site,
  dirty,
  onSaved,
  onShowErrors,
}: {
  draft: SiteContent;
  valid: boolean;
  errorCount: number;
  isAdmin: boolean;
  contactUrl?: string;
  site?: StudioProps["site"];
  dirty: boolean;
  onSaved: (content: SiteContent) => void;
  onShowErrors: () => void;
}) {
  const [creating, setCreating] = useState(false);
  const [customSlug, setCustomSlug] = useState<string>();
  const [owner, setOwner] = useState("");
  const [domain, setDomain] = useState("");
  const [slugStatus, setSlugStatus] = useState<SlugStatus>({ state: "idle" });
  const [created, setCreated] = useState<{ id: string; url: string }>();
  const [savedAt, setSavedAt] = useState<string>();
  const [error, setError] = useState<string>();
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  const slug = customSlug ?? slugify(draft.name);

  // Check the address while the admin types it.
  useEffect(() => {
    if (!creating) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setSlugStatus({ state: "checking" });
      const result = await checkSlugAvailability(slug);
      if (!cancelled) setSlugStatus(result.ok ? { state: "ok" } : { state: "error", message: result.message });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [slug, creating]);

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

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copia il link:", url);
    }
  }

  if (created) {
    return (
      <div className="space-y-3 border-t border-ink/10 bg-enamel p-4 text-paper" role="status">
        <p className="font-display text-2xl leading-tight">È online.</p>
        <p className="truncate text-sm text-paper/80">{created.url.replace(/^https?:\/\//, "")}</p>
        <div className="flex flex-wrap gap-2">
          <a
            href={created.url}
            target="_blank"
            rel="noopener"
            className="rounded-full bg-paper px-4 py-2 text-sm font-semibold text-enamel"
          >
            Apri il sito
          </a>
          <button
            type="button"
            onClick={() => copy(created.url)}
            className="rounded-full border border-paper/40 px-4 py-2 text-sm font-semibold"
          >
            {copied ? "Copiato" : "Copia link"}
          </button>
          <a
            href={`/crea?site=${created.id}`}
            className="rounded-full border border-paper/40 px-4 py-2 text-sm font-semibold"
          >
            Continua a modificarlo
          </a>
        </div>
        <button
          type="button"
          className="text-sm text-paper/80 underline underline-offset-2"
          onClick={() => {
            setCreated(undefined);
            setCustomSlug(undefined);
            setOwner("");
            setDomain("");
          }}
        >
          Componi un altro sito
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3 border-t border-ink/10 bg-paper p-4">
      {errorCount > 0 && (
        <p role="alert" className="flex flex-wrap items-center gap-x-2 text-sm text-alert">
          {errorCount === 1 ? "Un campo da sistemare." : `${errorCount} campi da sistemare.`}
          <button type="button" onClick={onShowErrors} className="font-semibold underline underline-offset-2">
            Mostrami dove
          </button>
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-alert">
          {error}
        </p>
      )}
      {site && savedAt && !dirty && (
        <p role="status" className="text-sm text-enamel">
          Salvato alle {savedAt}.{" "}
          <a href={site.url} target="_blank" rel="noopener" className="font-semibold underline">
            Apri il sito
          </a>
        </p>
      )}

      {isAdmin && creating && !site && (
        <form
          className="space-y-3 rounded-xl border border-ink/10 bg-white p-3"
          onSubmit={(e) => {
            e.preventDefault();
            setError(undefined);
            start(async () => {
              const result = await createSiteFromStudio(
                { slug, ownerEmail: owner.trim() || undefined, domain: domain.trim() || undefined },
                draft,
              );
              if (result.ok) {
                setCreated({ id: result.id, url: result.url });
                setCreating(false);
              } else {
                setError(result.message);
              }
            });
          }}
        >
          <div>
            <TextField
              label="Indirizzo"
              value={slug}
              onChange={(v) => setCustomSlug(slugify(v))}
              hint="Diventa nome.tuodominio.it, oppure /s/nome"
              error={slugStatus.state === "error" ? slugStatus.message : undefined}
            />
            <p className="mt-1 text-xs" aria-live="polite">
              {slugStatus.state === "checking" && <span className="text-ink-soft">Controllo…</span>}
              {slugStatus.state === "ok" && <span className="text-enamel">Disponibile</span>}
            </p>
          </div>
          <TextField
            label="Email del titolare (facoltativa)"
            type="email"
            value={owner}
            onChange={setOwner}
            hint="Potrà entrare nel pannello e aggiornare i contenuti."
          />
          <TextField
            label="Dominio proprio (facoltativo)"
            value={domain}
            placeholder="trattoriarossi.it"
            onChange={setDomain}
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className={buttonClass.primary}
              disabled={pending || !valid || slugStatus.state !== "ok"}
            >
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
                setError(undefined);
                const result = await saveSite(site.id, draft);
                if (result.ok) {
                  onSaved(draft);
                  setSavedAt(new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }));
                } else {
                  setError(
                    result.reason === "invalid" ? "Alcuni campi non vanno bene." : "Salvataggio non riuscito. Riprova.",
                  );
                }
              })
            }
          >
            {pending ? "Salvataggio…" : dirty ? "Salva e pubblica" : "Tutto salvato"}
          </button>
        )}
        {isAdmin && !site && !creating && (
          <button
            type="button"
            className={buttonClass.primary}
            disabled={!valid}
            title={valid ? undefined : "Sistema prima i campi segnati"}
            onClick={() => setCreating(true)}
          >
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
      {!isAdmin && (
        <p className="text-xs text-ink-soft">
          Stai provando il configuratore: la bozza resta in questo browser.{" "}
          <a href="/admin/login" className="underline">
            Accedi
          </a>{" "}
          per pubblicare.
        </p>
      )}
    </div>
  );
}
