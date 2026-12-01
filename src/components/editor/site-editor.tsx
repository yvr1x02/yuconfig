"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { saveSite } from "@/app/(platform)/admin/actions";
import { DeviceToggle, PreviewFrame, type Device } from "@/components/configurator/preview-frame";
import { SiteView } from "@/components/site/site-view";
import { buttonClass } from "@/components/ui/form";
import { siteContentSchema, t, type Block, type Locale, type SiteContent } from "@/content/schema";
import type { Errors, Update } from "./shared";
import { Fieldset, TextField } from "@/components/ui/form";
import { BLOCK_INFO, defaultTitle } from "@/content/sectors";
import { BlockContentEditor } from "./block-content";
import { AddressFields, ClosuresEditor, ContactFields, FoodFields, HoursEditor } from "./business";
import { UploadContext } from "./image-field";
import { TodayPanel } from "./today-panel";

type TabId = "today" | "content" | "hours" | "general";

const TAB_OF_PATH = (path: string): TabId => {
  const head = path.split(".")[0];
  if (head === "hours" || head === "closures") return "hours";
  if (head === "blocks") return "content";
  return "general";
};

type Status =
  | { kind: "idle" }
  | { kind: "saved"; at: string; message?: string }
  | { kind: "demo" }
  | { kind: "error"; message: string };

export function SiteEditor({
  siteId,
  initial,
  publicUrl,
  readOnly,
  studioUrl,
}: {
  siteId: string;
  initial: SiteContent;
  publicUrl: string;
  readOnly: boolean;
  /** Admins: link to change structure and style in the configurator. */
  studioUrl?: string;
}) {
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [tab, setTab] = useState<TabId>("today");
  const [device, setDevice] = useState<Device>("mobile");
  const [locale, setLocale] = useState<Locale>("it");
  const [showPreview, setShowPreview] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [serverErrors, setServerErrors] = useState<Errors>({});
  const [pending, start] = useTransition();
  const [openBlockId, setOpenBlockId] = useState<string | undefined>(initial.blocks[0]?.id);

  const update: Update = useCallback((fn) => {
    setDraft((d) => fn(d));
    setStatus({ kind: "idle" });
  }, []);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);

  const validation = useMemo(() => siteContentSchema.safeParse(draft), [draft]);
  const errors: Errors = useMemo(() => {
    const map: Errors = { ...serverErrors };
    if (!validation.success) for (const issue of validation.error.issues) map[issue.path.join(".")] ??= issue.message;
    return map;
  }, [validation, serverErrors]);
  const errorsByTab = useMemo(() => {
    const count: Record<TabId, number> = { today: 0, content: 0, hours: 0, general: 0 };
    for (const path of Object.keys(errors)) count[TAB_OF_PATH(path)]++;
    return count;
  }, [errors]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  /** Send `next` to the server; on success it becomes the saved version. */
  function persist(next: SiteContent, message?: string, onSaved?: (saved: SiteContent) => void) {
    start(async () => {
      const result = await saveSite(siteId, next);
      if (result.ok) {
        setSaved(next);
        onSaved?.(next);
        setServerErrors({});
        setStatus({ kind: "saved", at: result.savedAt, message });
      } else if (result.reason === "demo") {
        setStatus({ kind: "demo" });
      } else if (result.reason === "invalid") {
        setServerErrors(Object.fromEntries((result.issues ?? []).map((i) => [i.path, i.message])));
        setStatus({ kind: "error", message: "Il server ha rifiutato alcuni campi: controlla quelli in rosso." });
      } else {
        setStatus({ kind: "error", message: "Salvataggio non riuscito. Riprova tra poco." });
      }
    });
  }

  function save() {
    if (!validation.success) {
      const first = validation.error.issues[0];
      const path = first.path.join(".");
      setTab(TAB_OF_PATH(path));
      const blockIndex = path.match(/^blocks\.(\d+)/)?.[1];
      if (blockIndex !== undefined) setOpenBlockId(draft.blocks[Number(blockIndex)]?.id);
      setStatus({ kind: "error", message: "Alcuni campi sono da sistemare: li trovi segnati in rosso." });
      setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 120);
      return;
    }
    persist(validation.data, undefined, (next) => setDraft(next));
  }

  /**
   * One-tap actions (close today…): applied to the last saved version and saved
   * at once, then mirrored into the draft so unsaved edits elsewhere survive.
   */
  function quickSave(fn: (d: SiteContent) => SiteContent, message: string) {
    persist(fn(saved), message, () => setDraft((d) => fn(d)));
  }

  const bilingual = draft.locales.includes("en");
  const tabs: { id: TabId; label: string }[] = [
    { id: "today", label: "Oggi" },
    { id: "content", label: "Contenuti" },
    { id: "hours", label: "Orari e chiusure" },
    { id: "general", label: "Attività e contatti" },
  ];

  return (
    <UploadContext.Provider value={{ siteId, canUpload: !readOnly }}>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl leading-tight sm:text-5xl">{draft.name || "Senza nome"}</h1>
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener"
                className="text-sm text-ink-soft underline-offset-4 hover:underline"
              >
                {publicUrl.replace(/^https?:\/\//, "")} ↗
              </a>
              {studioUrl && (
                <a href={studioUrl} className="ml-4 text-sm font-medium text-enamel underline-offset-4 hover:underline">
                  Cambia struttura e stile nel configuratore
                </a>
              )}
            </div>
            <button
              type="button"
              className={`${buttonClass.secondary} xl:hidden`}
              onClick={() => setShowPreview((v) => !v)}
            >
              {showPreview ? "Torna alle modifiche" : "Anteprima"}
            </button>
          </div>

          {readOnly && (
            <p className="mt-6 rounded-xl border border-brass/40 bg-brass/10 p-4 text-sm">
              <strong>Sito dimostrativo.</strong> Puoi cambiare tutto e vedere il risultato nell&apos;anteprima, ma le
              modifiche non vengono salvate.
            </p>
          )}

          <div className={showPreview ? "hidden xl:block" : ""}>
            <div role="tablist" aria-label="Sezioni" className="mt-8 flex gap-1 overflow-x-auto border-b border-ink/10">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  id={`tab-${t.id}`}
                  aria-selected={tab === t.id}
                  aria-controls={`panel-${t.id}`}
                  onClick={() => setTab(t.id)}
                  className={`-mb-px shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${tab === t.id ? "border-enamel text-ink" : "border-transparent text-ink-soft hover:text-ink"}`}
                >
                  {t.label}
                  {errorsByTab[t.id] > 0 && (
                    <span
                      className="ml-2 rounded-full bg-alert px-1.5 py-0.5 text-[0.7rem] text-white"
                      aria-label={`${errorsByTab[t.id]} errori`}
                    >
                      {errorsByTab[t.id]}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="py-8">
              {tab === "today" && (
                <TodayPanel
                  draft={draft}
                  quickSave={quickSave}
                  pending={pending}
                  goToContent={(id) => {
                    setOpenBlockId(id);
                    setTab("content");
                  }}
                  goToHours={() => setTab("hours")}
                />
              )}
              {tab === "content" && (
                <ContentTab
                  draft={draft}
                  update={update}
                  errors={errors}
                  bilingual={bilingual}
                  openBlockId={openBlockId}
                  onToggle={setOpenBlockId}
                />
              )}
              {tab === "hours" && (
                <div className="space-y-10">
                  <HoursEditor draft={draft} update={update} errors={errors} />
                  <ClosuresEditor draft={draft} update={update} errors={errors} bilingual={bilingual} />
                </div>
              )}
              {tab === "general" && (
                <div className="space-y-10">
                  <Fieldset legend="Attività">
                    <TextField
                      label="Nome"
                      value={draft.name}
                      maxLength={80}
                      error={errors["name"]}
                      onChange={(name) => update((d) => ({ ...d, name }))}
                    />
                  </Fieldset>
                  <ContactFields draft={draft} update={update} errors={errors} />
                  <AddressFields draft={draft} update={update} errors={errors} />
                  <FoodFields draft={draft} update={update} errors={errors} />
                </div>
              )}
            </div>
          </div>

          {showPreview && (
            <div className="mt-6 xl:hidden">
              <PreviewFrame device="mobile" height={700}>
                <SiteView content={draft} locale={locale} onLocaleChange={setLocale} />
              </PreviewFrame>
            </div>
          )}
        </div>

        <aside aria-label="Anteprima" className="hidden xl:block">
          <div className="sticky top-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-ink-soft">Anteprima</span>
              <DeviceToggle device={device} onChange={setDevice} />
            </div>
            <PreviewFrame device={device} height={640}>
              <SiteView content={draft} locale={locale} onLocaleChange={setLocale} />
            </PreviewFrame>
          </div>
        </aside>

        {/* Save bar */}
        <div className="sticky bottom-0 z-20 -mx-5 border-t border-ink/10 bg-paper/95 px-5 py-3 backdrop-blur xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" aria-live="polite" className="text-sm">
              {status.kind === "saved" && (
                <span className="text-enamel">{status.message ?? "Salvato. Il sito è già aggiornato."}</span>
              )}
              {status.kind === "demo" && (
                <span className="text-ink-soft">Modalità demo: le modifiche restano solo qui.</span>
              )}
              {status.kind === "error" && <span className="text-alert">{status.message}</span>}
              {status.kind === "idle" && (
                <span className="text-ink-soft">{dirty ? "Modifiche non salvate" : "Nessuna modifica"}</span>
              )}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                className={buttonClass.ghost}
                disabled={!dirty || pending}
                onClick={() => {
                  setDraft(saved);
                  setServerErrors({});
                  setStatus({ kind: "idle" });
                }}
              >
                Annulla modifiche
              </button>
              <button type="button" className={buttonClass.primary} disabled={!dirty || pending} onClick={save}>
                {pending ? "Salvataggio…" : "Salva e pubblica"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </UploadContext.Provider>
  );
}

/** Owners edit the content of each section; structure and style stay as designed. */
function ContentTab({
  draft,
  update,
  errors,
  bilingual,
  openBlockId,
  onToggle,
}: {
  draft: SiteContent;
  update: Update;
  errors: Errors;
  bilingual: boolean;
  openBlockId?: string;
  onToggle: (id: string | undefined) => void;
}) {
  const replace = (index: number, block: Block) =>
    update((d) => ({ ...d, blocks: d.blocks.map((b, i) => (i === index ? block : b)) }));
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">Apri una sezione per cambiarne testi, prezzi e foto.</p>
      {draft.blocks.map((block, index) =>
        block.hidden ? null : (
          <details
            key={block.id}
            className="group scroll-mt-4 rounded-2xl border border-ink/10 bg-white"
            open={openBlockId === block.id}
            ref={(el) => {
              if (el && openBlockId === block.id && !el.dataset.scrolled) {
                el.dataset.scrolled = "1";
                el.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }}
          >
            <summary
              className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3"
              onClick={(e) => {
                e.preventDefault();
                onToggle(openBlockId === block.id ? undefined : block.id);
              }}
            >
              <span>
                <span className="block font-semibold">
                  {t(block.title, "it") || defaultTitle(draft.sector, block.type, "it") || BLOCK_INFO[block.type].label}
                </span>
                <span className="block text-xs text-ink-soft">{BLOCK_INFO[block.type].label}</span>
              </span>
              {Object.keys(errors).some((p) => p.startsWith(`blocks.${index}.`)) && (
                <span className="rounded-full bg-alert px-2 py-0.5 text-xs text-white">Da sistemare</span>
              )}
            </summary>
            <div className="border-t border-ink/10 p-4">
              <BlockContentEditor
                block={block}
                onChange={(next) => replace(index, next)}
                bilingual={bilingual}
                error={(path) => errors[`blocks.${index}.${path}`]}
              />
            </div>
          </details>
        ),
      )}
    </div>
  );
}
