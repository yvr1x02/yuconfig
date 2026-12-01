"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { saveSite } from "@/app/(platform)/admin/actions";
import { DeviceToggle, PreviewFrame, type Device } from "@/components/configurator/preview-frame";
import { SiteView } from "@/components/site/site-view";
import { buttonClass } from "@/components/ui/form";
import { siteContentSchema, type Locale, type SiteContent } from "@/content/schema";
import type { Errors, Update } from "./shared";
import { GeneralTab, HoursTab, MenuTab, PhotosTab, ProductsTab } from "./tabs";

type TabId = "general" | "hours" | "items" | "photos";

const TAB_OF_PATH = (path: string): TabId => {
  const head = path.split(".")[0];
  if (head === "hours" || head === "closures") return "hours";
  if (head === "menu" || head === "categories") return "items";
  if (head === "hero" || head === "gallery") return "photos";
  return "general";
};

type Status = { kind: "idle" } | { kind: "saved"; at: string } | { kind: "demo" } | { kind: "error"; message: string };

export function SiteEditor({
  siteId,
  initial,
  publicUrl,
  readOnly,
}: {
  siteId: string;
  initial: SiteContent;
  publicUrl: string;
  readOnly: boolean;
}) {
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [tab, setTab] = useState<TabId>("general");
  const [device, setDevice] = useState<Device>("mobile");
  const [locale, setLocale] = useState<Locale>("it");
  const [showPreview, setShowPreview] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [serverErrors, setServerErrors] = useState<Errors>({});
  const [pending, start] = useTransition();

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
    const count: Record<TabId, number> = { general: 0, hours: 0, items: 0, photos: 0 };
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

  function save() {
    if (!validation.success) {
      const first = validation.error.issues[0];
      setTab(TAB_OF_PATH(first.path.join(".")));
      setStatus({ kind: "error", message: "Alcuni campi sono da sistemare: li trovi segnati in rosso." });
      return;
    }
    start(async () => {
      const result = await saveSite(siteId, validation.data);
      if (result.ok) {
        setSaved(validation.data);
        setDraft(validation.data);
        setServerErrors({});
        setStatus({ kind: "saved", at: result.savedAt });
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

  const bilingual = draft.locales.includes("en");
  const tabs: { id: TabId; label: string }[] = [
    { id: "general", label: "Generale" },
    { id: "hours", label: "Orari e chiusure" },
    { id: "items", label: draft.sector === "restaurant" ? "Menù" : "Prodotti" },
    { id: "photos", label: "Foto" },
  ];
  const tabProps = { draft, update, errors, bilingual, siteId, readOnly };

  return (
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
            {tab === "general" && <GeneralTab {...tabProps} />}
            {tab === "hours" && <HoursTab {...tabProps} />}
            {tab === "items" &&
              (draft.sector === "restaurant" ? (
                <MenuTab {...tabProps} draft={draft} />
              ) : (
                <ProductsTab {...tabProps} draft={draft} />
              ))}
            {tab === "photos" && <PhotosTab {...tabProps} />}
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
            {status.kind === "saved" && <span className="text-enamel">Salvato. Il sito è già aggiornato.</span>}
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
  );
}
