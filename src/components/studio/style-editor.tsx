"use client";

import { ImageField } from "@/components/editor/image-field";
import { BilingualInput } from "@/components/editor/shared";
import { buttonClass, Fieldset } from "@/components/ui/form";
import { DENSITIES, SHAPES, type SiteContent } from "@/content/schema";
import {
  DENSITY_LABELS,
  FONT_PAIR_LIST,
  PALETTE_LIST,
  PALETTES_BY_ID,
  resolveColors,
  SHAPE_LABELS,
} from "@/content/style";

type Props = { draft: SiteContent; update: (fn: (d: SiteContent) => SiteContent) => void };

export function StyleEditor({ draft, update }: Props) {
  const style = draft.style;
  const set = (patch: Partial<SiteContent["style"]>) => update((d) => ({ ...d, style: { ...d.style, ...patch } }));
  const resolved = resolveColors(style);
  const adjusted = style.accent && resolved.accent.toUpperCase() !== style.accent.toUpperCase();

  return (
    <div className="space-y-8">
      <Fieldset legend="Colori">
        <div className="grid grid-cols-4 gap-2">
          {PALETTE_LIST.map((p) => (
            <label
              key={p.id}
              className="cursor-pointer overflow-hidden rounded-lg border border-ink/15 has-checked:ring-2 has-checked:ring-enamel"
              title={p.label}
            >
              <input
                type="radio"
                name="palette"
                className="sr-only"
                checked={style.palette === p.id}
                onChange={() => set({ palette: p.id })}
              />
              <span className="flex h-12 items-end gap-1 p-1.5" style={{ background: p.bg }}>
                <span className="size-4 rounded-full" style={{ background: p.accent }} />
                <span className="size-4 rounded-full" style={{ background: p.ink }} />
              </span>
              <span className="block bg-white px-1.5 py-1 text-[0.7rem] leading-tight">{p.label}</span>
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="color"
              value={style.accent ?? PALETTES_BY_ID[style.palette].accent}
              onChange={(e) => set({ accent: e.target.value.toUpperCase() })}
              className="h-9 w-12 cursor-pointer rounded border border-ink/15 bg-white"
            />
            Colore del marchio
          </label>
          {style.accent && (
            <button type="button" className={buttonClass.ghost} onClick={() => set({ accent: undefined })}>
              Usa quello della palette
            </button>
          )}
        </div>
        {adjusted && (
          <p className="text-xs text-ink-soft">
            Colore scurito/schiarito a <code className="rounded bg-ink/5 px-1">{resolved.accent}</code> perché il testo
            resti leggibile.
          </p>
        )}
      </Fieldset>

      <Fieldset legend="Caratteri">
        <div className="grid grid-cols-2 gap-2">
          {FONT_PAIR_LIST.map((f) => (
            <label
              key={f.id}
              className="cursor-pointer rounded-lg border border-ink/15 bg-white p-3 has-checked:border-enamel has-checked:ring-2 has-checked:ring-enamel/20"
            >
              <input
                type="radio"
                name="fonts"
                className="sr-only"
                checked={style.fonts === f.id}
                onChange={() => set({ fonts: f.id })}
              />
              <span
                className="block truncate text-2xl leading-tight"
                style={{ fontFamily: f.display, fontWeight: f.displayWeight }}
              >
                {draft.name.split(/\s+/).slice(0, 2).join(" ") || "Aa"}
              </span>
              <span className="mt-1 block text-xs text-ink-soft" style={{ fontFamily: f.body }}>
                {f.label}
              </span>
            </label>
          ))}
        </div>
      </Fieldset>

      <Fieldset legend="Forme e spazi">
        <Segmented
          label="Angoli"
          value={style.shape}
          options={SHAPES.map((s) => [s, SHAPE_LABELS[s]] as const)}
          onChange={(shape) => set({ shape })}
        />
        <Segmented
          label="Spazi"
          value={style.density}
          options={DENSITIES.map((d) => [d, DENSITY_LABELS[d]] as const)}
          onChange={(density) => set({ density })}
        />
      </Fieldset>

      <Fieldset legend="Logo">
        <ImageField
          label="Logo (quadrato)"
          image={draft.logo}
          compact
          onChange={(logo) => update((d) => ({ ...d, logo }))}
        />
        {draft.logo && (
          <BilingualInput
            label="Descrizione del logo"
            required
            value={draft.logo.alt}
            bilingual={false}
            onChange={(alt) => update((d) => ({ ...d, logo: d.logo ? { ...d.logo, alt } : undefined }))}
          />
        )}
      </Fieldset>
    </div>
  );
}

export function Segmented<V extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: V;
  options: readonly (readonly [V, string])[];
  onChange: (v: V) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex items-center justify-between gap-3">
      <span className="text-sm font-medium">{label}</span>
      <div className="inline-flex flex-wrap rounded-full border border-ink/15 bg-white p-0.5 text-sm">
        {options.map(([v, l]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            onClick={() => onChange(v)}
            className={`rounded-full px-3 py-1 transition-colors ${value === v ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"}`}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
