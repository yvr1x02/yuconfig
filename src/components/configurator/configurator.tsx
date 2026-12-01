"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Logo } from "@/components/platform/logo";
import { SiteView } from "@/components/site/site-view";
import { buttonClass, Fieldset, TextField } from "@/components/ui/form";
import { SECTOR_STARTERS } from "@/content/demo";
import { HOURS_PRESETS, slugify } from "@/content/presets";
import { siteContentSchema, type Locale, type Sector, type SiteContent } from "@/content/schema";
import { THEME_LIST } from "@/content/themes";
import { DeviceToggle, PreviewFrame, type Device } from "./preview-frame";

const STORAGE_KEY = "yuconfig:configuratore:v1";

const SECTORS: { id: Sector; label: string; description: string }[] = [
  { id: "restaurant", label: "Ristorante", description: "Trattorie, osterie, bar, enoteche" },
  { id: "shop", label: "Negozio", description: "Botteghe, forni, alimentari, artigiani" },
];

function starter(sector: Sector): SiteContent {
  return structuredClone(SECTOR_STARTERS[sector]);
}

function loadDraft(): SiteContent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const parsed = siteContentSchema.safeParse(data);
    if (parsed.success) return parsed.data;
    // Keep drafts with half-typed values (e.g. an incomplete postcode), drop structurally broken ones.
    const structural = parsed.error.issues.some((i) => i.code === "invalid_type" || i.code === "invalid_union");
    return structural ? null : (data as SiteContent);
  } catch {
    return null;
  }
}

export function Configurator({ contactUrl }: { contactUrl?: string }) {
  const [draft, setDraft] = useState<SiteContent>(() => starter("restaurant"));
  const [locale, setLocale] = useState<Locale>("it");
  const [device, setDevice] = useState<Device>("mobile");
  const [hoursPreset, setHoursPreset] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Restore the previous draft after hydration (localStorage is browser-only).
  useEffect(() => {
    const saved = loadDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
    if (saved) setDraft(saved);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Private mode or full storage: the configurator still works, it just won't remember.
    }
  }, [draft, loaded]);

  const validation = useMemo(() => siteContentSchema.safeParse(draft), [draft]);
  const errors = useMemo(() => {
    const map: Record<string, string> = {};
    if (!validation.success) for (const issue of validation.error.issues) map[issue.path.join(".")] ??= issue.message;
    return map;
  }, [validation]);

  const bilingual = draft.locales.includes("en");
  const update = (patch: Partial<SiteContent>) => setDraft((d) => ({ ...d, ...patch }) as SiteContent);

  function changeSector(sector: Sector) {
    if (sector === draft.sector) return;
    // Keep what the user typed about the business, swap the sector-specific content.
    const next = starter(sector);
    setDraft({
      ...next,
      name: draft.name,
      address: draft.address,
      contact: draft.contact,
      theme: draft.theme,
      locales: draft.locales,
    });
  }

  const exportPayload = useMemo(() => JSON.stringify({ slug: slugify(draft.name), content: draft }, null, 2), [draft]);

  function download() {
    const blob = new Blob([exportPayload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugify(draft.name) || "sito"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(exportPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      download();
    }
  }

  function reset() {
    setDraft(starter(draft.sector));
    setHoursPreset("");
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[26rem_1fr]">
      <aside className="border-b border-ink/10 bg-paper lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-b-0">
        <div className="space-y-8 p-6">
          <div className="flex items-center justify-between">
            <Link href="/" aria-label="Torna alla home di YuConfig">
              <Logo />
            </Link>
            <button type="button" onClick={reset} className={buttonClass.ghost}>
              Ricomincia
            </button>
          </div>

          <div>
            <h1 className="font-display text-4xl leading-tight">Configuratore</h1>
            <p className="mt-1 text-sm text-ink-soft">
              Cambia le opzioni e guarda il sito a destra. Testi, menù e foto si completano dopo, nel pannello.
            </p>
          </div>

          <Fieldset legend="1 · Che attività è">
            <div className="grid grid-cols-2 gap-2">
              {SECTORS.map((s) => (
                <label
                  key={s.id}
                  className="cursor-pointer rounded-xl border border-ink/15 bg-white p-3 transition-colors has-checked:border-enamel has-checked:ring-2 has-checked:ring-enamel/20"
                >
                  <input
                    type="radio"
                    name="sector"
                    className="sr-only"
                    checked={draft.sector === s.id}
                    onChange={() => changeSector(s.id)}
                  />
                  <span className="block font-semibold">{s.label}</span>
                  <span className="block text-xs text-ink-soft">{s.description}</span>
                </label>
              ))}
            </div>
          </Fieldset>

          <Fieldset legend="2 · Stile">
            <div className="grid grid-cols-2 gap-2">
              {THEME_LIST.map((theme) => (
                <label
                  key={theme.id}
                  className="cursor-pointer overflow-hidden rounded-xl border border-ink/15 bg-white transition-colors has-checked:border-enamel has-checked:ring-2 has-checked:ring-enamel/20"
                >
                  <input
                    type="radio"
                    name="theme"
                    className="sr-only"
                    checked={draft.theme === theme.id}
                    onChange={() => update({ theme: theme.id })}
                  />
                  <span
                    className="flex h-14 items-end px-3 pb-2 text-lg"
                    style={{ background: theme.colors.bg, color: theme.colors.ink, fontFamily: theme.fonts.display }}
                  >
                    {theme.label}
                    <span className="ml-auto size-3 rounded-full" style={{ background: theme.colors.accent }} />
                  </span>
                  <span className="block px-3 py-2 text-xs leading-snug text-ink-soft">{theme.description}</span>
                </label>
              ))}
            </div>
          </Fieldset>

          <Fieldset legend="3 · I tuoi dati">
            <TextField
              label="Nome dell'attività"
              value={draft.name}
              onChange={(name) => update({ name })}
              error={errors["name"]}
              maxLength={80}
            />
            <TextField
              label="Slogan"
              hint="Una riga: cosa fate e perché venire da voi."
              value={draft.tagline.it}
              onChange={(it) => update({ tagline: { ...draft.tagline, it } })}
              error={errors["tagline.it"]}
              maxLength={140}
            />
            {bilingual && (
              <TextField
                label="Slogan in inglese"
                value={draft.tagline.en ?? ""}
                onChange={(en) => update({ tagline: { ...draft.tagline, en } })}
                maxLength={140}
              />
            )}
            <div className="grid grid-cols-[1fr_7rem] gap-3">
              <TextField
                label="Via e numero"
                value={draft.address.street}
                onChange={(street) => update({ address: { ...draft.address, street } })}
                error={errors["address.street"]}
                autoComplete="street-address"
              />
              <TextField
                label="CAP"
                value={draft.address.postalCode}
                onChange={(postalCode) => update({ address: { ...draft.address, postalCode } })}
                error={errors["address.postalCode"]}
                inputMode="numeric"
                maxLength={5}
              />
            </div>
            <div className="grid grid-cols-[1fr_5rem] gap-3">
              <TextField
                label="Città"
                value={draft.address.city}
                onChange={(city) => update({ address: { ...draft.address, city, lat: undefined, lng: undefined } })}
                error={errors["address.city"]}
              />
              <TextField
                label="Prov."
                value={draft.address.province}
                onChange={(province) => update({ address: { ...draft.address, province: province.toUpperCase() } })}
                error={errors["address.province"]}
                maxLength={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Telefono"
                type="tel"
                value={draft.contact.phone ?? ""}
                onChange={(phone) => update({ contact: { ...draft.contact, phone: phone || undefined } })}
                error={errors["contact.phone"]}
              />
              <TextField
                label="WhatsApp"
                type="tel"
                value={draft.contact.whatsapp ?? ""}
                onChange={(whatsapp) => update({ contact: { ...draft.contact, whatsapp: whatsapp || undefined } })}
                error={errors["contact.whatsapp"]}
              />
            </div>
          </Fieldset>

          <Fieldset legend="4 · Orari e lingue">
            <div className="space-y-1.5">
              <label htmlFor="hours-preset" className="block text-sm font-medium">
                Orari di partenza
              </label>
              <select
                id="hours-preset"
                value={hoursPreset}
                onChange={(e) => {
                  const preset = HOURS_PRESETS.find((p) => p.id === e.target.value);
                  setHoursPreset(e.target.value);
                  if (preset) update({ hours: structuredClone(preset.hours) });
                }}
                className="w-full rounded-lg border border-ink/15 bg-white px-3 py-2"
              >
                <option value="">Quelli dell&apos;esempio</option>
                {HOURS_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-ink-soft">Gli orari giorno per giorno si sistemano nel pannello.</p>
            </div>
            <label className="flex items-start gap-3 rounded-xl border border-ink/15 bg-white p-3">
              <input
                type="checkbox"
                className="mt-1 size-4 accent-enamel"
                checked={bilingual}
                onChange={(e) => {
                  update({ locales: e.target.checked ? ["it", "en"] : ["it"] });
                  if (!e.target.checked) setLocale("it");
                }}
              />
              <span>
                <span className="block font-medium">Versione in inglese</span>
                <span className="block text-xs text-ink-soft">
                  Per i turisti. Dove manca un testo si vede l&apos;italiano.
                </span>
              </span>
            </label>
          </Fieldset>

          <Fieldset legend="5 · E adesso">
            {!validation.success && (
              <p role="alert" className="rounded-lg bg-alert/10 p-3 text-sm text-alert">
                Ci sono {Object.keys(errors).length} campi da sistemare prima di esportare.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {contactUrl && (
                <a href={contactUrl} className={buttonClass.primary}>
                  Voglio questo sito
                </a>
              )}
              <button type="button" onClick={download} disabled={!validation.success} className={buttonClass.secondary}>
                Scarica la configurazione
              </button>
              <button type="button" onClick={copy} disabled={!validation.success} className={buttonClass.ghost}>
                {copied ? "Copiata" : "Copia JSON"}
              </button>
            </div>
            <p className="text-xs text-ink-soft">
              Il file contiene tutto il sito. Con <code className="rounded bg-ink/5 px-1">pnpm site:create</code>{" "}
              diventa un sito vero, con il pannello per il titolare.
            </p>
          </Fieldset>
        </div>
      </aside>

      <section aria-label="Anteprima" className="min-w-0 bg-paper-deep/60 p-4 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-soft">
            Anteprima dal vivo ·{" "}
            <span className="font-medium text-ink">{slugify(draft.name) || "il-tuo-sito"}.yuconfig.it</span>
          </p>
          <DeviceToggle device={device} onChange={setDevice} />
        </div>
        <PreviewFrame device={device} height={820}>
          <SiteView content={draft} locale={locale} onLocaleChange={setLocale} />
        </PreviewFrame>
      </section>
    </div>
  );
}
