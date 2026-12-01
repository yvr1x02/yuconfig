"use client";

import { useRef, useState, useTransition } from "react";
import { uploadImage } from "@/app/(platform)/admin/actions";
import { buttonClass, Fieldset, inputClass, TextField } from "@/components/ui/form";
import { dict } from "@/content/i18n";
import {
  ALLERGENS,
  WEEKDAYS,
  type MenuItem,
  type RestaurantContent,
  type ShopContent,
  type SiteContent,
  type SiteImage,
} from "@/content/schema";
import { THEME_LIST } from "@/content/themes";
import { BilingualInput, moveItem, newId, PriceInput, RowActions, type Errors, type Update } from "./shared";

const it = dict("it");
const timeInputClass = `${inputClass.replace("w-full", "")} w-32`;

type TabProps = {
  draft: SiteContent;
  update: Update;
  errors: Errors;
  bilingual: boolean;
  siteId: string;
  readOnly: boolean;
};

/* ───────────────────────── General ───────────────────────── */

export function GeneralTab({ draft, update, errors, bilingual }: TabProps) {
  const set = (patch: Partial<SiteContent>) => update((d) => ({ ...d, ...patch }) as SiteContent);
  const contact = (patch: Partial<SiteContent["contact"]>) =>
    update((d) => ({ ...d, contact: { ...d.contact, ...patch } }));
  const address = (patch: Partial<SiteContent["address"]>) =>
    update((d) => ({ ...d, address: { ...d.address, ...patch } }));
  const optional = (v: string) => v.trim() || undefined;

  return (
    <div className="space-y-10">
      <Fieldset legend="Attività">
        <TextField
          label="Nome"
          value={draft.name}
          onChange={(name) => set({ name })}
          error={errors["name"]}
          maxLength={80}
        />
        <BilingualInput
          label="Slogan"
          required
          value={draft.tagline}
          onChange={(tagline) => set({ tagline })}
          bilingual={bilingual}
          error={errors["tagline.it"]}
          maxLength={140}
        />
        <BilingualInput
          label="Chi siamo"
          required
          multiline
          value={draft.about}
          onChange={(about) => set({ about })}
          bilingual={bilingual}
          error={errors["about.it"]}
          maxLength={1500}
        />
        {draft.sector === "restaurant" && (
          <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
            <TextField
              label="Tipo di cucina"
              hint="Separati da virgola, es. Toscana, Pesce"
              value={draft.cuisine.join(", ")}
              onChange={(v) =>
                update((d) => ({
                  ...(d as RestaurantContent),
                  cuisine: v
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .slice(0, 5),
                }))
              }
            />
            <label className="block space-y-1.5">
              <span className="block text-sm font-medium">Fascia di prezzo</span>
              <select
                value={draft.priceRange ?? ""}
                onChange={(e) =>
                  update((d) => ({
                    ...(d as RestaurantContent),
                    priceRange: (e.target.value || undefined) as RestaurantContent["priceRange"],
                  }))
                }
                className={inputClass}
              >
                <option value="">—</option>
                {["€", "€€", "€€€", "€€€€"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
          </div>
        )}
      </Fieldset>

      <Fieldset legend="Aspetto e lingue">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {THEME_LIST.map((theme) => (
            <label
              key={theme.id}
              className="cursor-pointer overflow-hidden rounded-xl border border-ink/15 bg-white has-checked:border-enamel has-checked:ring-2 has-checked:ring-enamel/20"
            >
              <input
                type="radio"
                name="theme"
                className="sr-only"
                checked={draft.theme === theme.id}
                onChange={() => set({ theme: theme.id })}
              />
              <span
                className="flex h-12 items-end px-3 pb-1.5"
                style={{ background: theme.colors.bg, color: theme.colors.ink, fontFamily: theme.fonts.display }}
              >
                {theme.label}
              </span>
              <span className="block h-1.5" style={{ background: theme.colors.accent }} />
            </label>
          ))}
        </div>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="size-4 accent-enamel"
            checked={bilingual}
            onChange={(e) => set({ locales: e.target.checked ? ["it", "en"] : ["it"] })}
          />
          <span>Pubblica anche la versione in inglese</span>
        </label>
      </Fieldset>

      <Fieldset legend="Indirizzo">
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <TextField
            label="Via e numero"
            value={draft.address.street}
            onChange={(street) => address({ street })}
            error={errors["address.street"]}
          />
          <TextField
            label="CAP"
            value={draft.address.postalCode}
            onChange={(postalCode) => address({ postalCode })}
            error={errors["address.postalCode"]}
            inputMode="numeric"
            maxLength={5}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_6rem]">
          <TextField
            label="Città"
            value={draft.address.city}
            onChange={(city) => address({ city })}
            error={errors["address.city"]}
          />
          <TextField
            label="Provincia"
            value={draft.address.province}
            onChange={(p) => address({ province: p.toUpperCase() })}
            error={errors["address.province"]}
            maxLength={2}
          />
        </div>
      </Fieldset>

      <Fieldset legend="Contatti">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Telefono"
            type="tel"
            value={draft.contact.phone ?? ""}
            onChange={(v) => contact({ phone: optional(v) })}
            error={errors["contact.phone"]}
          />
          <TextField
            label="WhatsApp"
            type="tel"
            value={draft.contact.whatsapp ?? ""}
            onChange={(v) => contact({ whatsapp: optional(v) })}
            error={errors["contact.whatsapp"]}
          />
          <TextField
            label="Email"
            type="email"
            value={draft.contact.email ?? ""}
            onChange={(v) => contact({ email: optional(v) })}
            error={errors["contact.email"]}
          />
          {draft.sector === "restaurant" && (
            <TextField
              label="Link per prenotare"
              type="url"
              hint="Se c'è, il pulsante principale diventa “Prenota”."
              value={draft.contact.bookingUrl ?? ""}
              onChange={(v) => contact({ bookingUrl: optional(v) })}
              error={errors["contact.bookingUrl"]}
            />
          )}
          <TextField
            label="Instagram"
            type="url"
            placeholder="https://instagram.com/…"
            value={draft.contact.instagram ?? ""}
            onChange={(v) => contact({ instagram: optional(v) })}
            error={errors["contact.instagram"]}
          />
          <TextField
            label="Facebook"
            type="url"
            placeholder="https://facebook.com/…"
            value={draft.contact.facebook ?? ""}
            onChange={(v) => contact({ facebook: optional(v) })}
            error={errors["contact.facebook"]}
          />
        </div>
      </Fieldset>
    </div>
  );
}

/* ───────────────────────── Hours & closures ───────────────────────── */

export function HoursTab({ draft, update, errors, bilingual }: TabProps) {
  const setDay = (day: (typeof WEEKDAYS)[number], ranges: SiteContent["hours"]["mon"]) =>
    update((d) => ({ ...d, hours: { ...d.hours, [day]: ranges } }));

  function copyToWeekdays() {
    update((d) => ({
      ...d,
      hours: { ...d.hours, tue: [...d.hours.mon], wed: [...d.hours.mon], thu: [...d.hours.mon], fri: [...d.hours.mon] },
    }));
  }

  return (
    <div className="space-y-10">
      <Fieldset legend="Orario settimanale">
        <p className="text-sm text-ink-soft">
          Una fascia che finisce dopo mezzanotte (es. 19:00–01:00) vale fino alla notte del giorno dopo.
        </p>
        <ul className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white">
          {WEEKDAYS.map((day) => {
            const ranges = draft.hours[day];
            return (
              <li key={day} className="grid gap-3 p-4 sm:grid-cols-[8rem_1fr]">
                <span className="pt-2 font-medium">{it.weekdays[day]}</span>
                <div className="space-y-2">
                  {ranges.length === 0 && <p className="pt-2 text-sm text-ink-soft">Chiuso</p>}
                  {ranges.map((range, i) => (
                    <div key={i} className="flex flex-wrap items-center gap-2">
                      <input
                        type="time"
                        aria-label={`${it.weekdays[day]}, apertura ${i + 1}`}
                        value={range.from}
                        onChange={(e) =>
                          setDay(
                            day,
                            ranges.map((r, j) => (j === i ? { ...r, from: e.target.value } : r)),
                          )
                        }
                        className={timeInputClass}
                      />
                      <span aria-hidden>–</span>
                      <input
                        type="time"
                        aria-label={`${it.weekdays[day]}, chiusura ${i + 1}`}
                        value={range.to === "24:00" ? "00:00" : range.to}
                        onChange={(e) =>
                          setDay(
                            day,
                            ranges.map((r, j) => (j === i ? { ...r, to: e.target.value } : r)),
                          )
                        }
                        className={timeInputClass}
                      />
                      <button
                        type="button"
                        className={buttonClass.danger}
                        onClick={() =>
                          setDay(
                            day,
                            ranges.filter((_, j) => j !== i),
                          )
                        }
                      >
                        Togli
                      </button>
                      {errors[`hours.${day}.${i}`] && (
                        <span className="text-xs text-alert">{errors[`hours.${day}.${i}`]}</span>
                      )}
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-1">
                    {ranges.length < 4 && (
                      <button
                        type="button"
                        className={buttonClass.ghost}
                        onClick={() =>
                          setDay(day, [
                            ...ranges,
                            ranges.length ? { from: "19:00", to: "22:30" } : { from: "12:00", to: "15:00" },
                          ])
                        }
                      >
                        + Aggiungi fascia
                      </button>
                    )}
                    {day === "mon" && (
                      <button type="button" className={buttonClass.ghost} onClick={copyToWeekdays}>
                        Copia sui giorni feriali
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Fieldset>

      <Fieldset legend="Chiusure straordinarie">
        <p className="text-sm text-ink-soft">
          Ferie, lavori, festività. Tre settimane prima compaiono in cima al sito e l&apos;“aperto ora” ne tiene conto.
        </p>
        <ul className="space-y-3">
          {draft.closures.map((closure, i) => (
            <li key={closure.id} className="space-y-3 rounded-2xl border border-ink/10 bg-white p-4">
              <div className="flex flex-wrap items-end gap-3">
                <TextField
                  label="Dal"
                  type="date"
                  value={closure.from}
                  onChange={(from) =>
                    update((d) => ({
                      ...d,
                      closures: d.closures.map((c, j) => (j === i ? { ...c, from, to: c.to < from ? from : c.to } : c)),
                    }))
                  }
                />
                <TextField
                  label="Al"
                  type="date"
                  value={closure.to}
                  min={closure.from}
                  onChange={(to) =>
                    update((d) => ({ ...d, closures: d.closures.map((c, j) => (j === i ? { ...c, to } : c)) }))
                  }
                  error={errors[`closures.${i}`]}
                />
                <button
                  type="button"
                  className={buttonClass.danger}
                  onClick={() => update((d) => ({ ...d, closures: d.closures.filter((_, j) => j !== i) }))}
                >
                  Elimina
                </button>
              </div>
              <BilingualInput
                label="Motivo (facoltativo)"
                value={closure.note}
                bilingual={bilingual}
                maxLength={200}
                onChange={(note) =>
                  update((d) => ({
                    ...d,
                    closures: d.closures.map((c, j) =>
                      j === i ? { ...c, note: note.it || note.en ? note : undefined } : c,
                    ),
                  }))
                }
              />
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={buttonClass.secondary}
          onClick={() => {
            const today = new Date().toISOString().slice(0, 10);
            update((d) => ({ ...d, closures: [...d.closures, { id: newId(), from: today, to: today }] }));
          }}
        >
          + Aggiungi chiusura
        </button>
      </Fieldset>
    </div>
  );
}

/* ───────────────────────── Menu ───────────────────────── */

export function MenuTab({ draft, update, errors, bilingual }: TabProps & { draft: RestaurantContent }) {
  const setMenu = (fn: (menu: RestaurantContent["menu"]) => RestaurantContent["menu"]) =>
    update((d) => ({ ...(d as RestaurantContent), menu: fn((d as RestaurantContent).menu) }));
  const setItem = (ci: number, ii: number, patch: Partial<MenuItem>) =>
    setMenu((menu) =>
      menu.map((c, i) =>
        i === ci ? { ...c, items: c.items.map((item, j) => (j === ii ? { ...item, ...patch } : item)) } : c,
      ),
    );

  return (
    <div className="space-y-6">
      {draft.menu.map((category, ci) => (
        <section key={category.id} className="rounded-2xl border border-ink/10 bg-white">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 p-4">
            <div className="min-w-60 flex-1">
              <BilingualInput
                label="Sezione del menù"
                required
                value={category.name}
                bilingual={bilingual}
                maxLength={80}
                error={errors[`menu.${ci}.name.it`]}
                onChange={(name) => setMenu((m) => m.map((c, i) => (i === ci ? { ...c, name } : c)))}
              />
            </div>
            <RowActions
              index={ci}
              count={draft.menu.length}
              label={category.name.it}
              onMove={(delta) => setMenu((m) => moveItem(m, ci, delta))}
              onRemove={() => {
                if (confirm(`Eliminare la sezione “${category.name.it}” e i suoi piatti?`))
                  setMenu((m) => m.filter((_, i) => i !== ci));
              }}
            />
          </div>
          <ul className="divide-y divide-ink/10">
            {category.items.map((item, ii) => (
              <li key={item.id} className="space-y-3 p-4">
                <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
                  <BilingualInput
                    label="Piatto"
                    required
                    value={item.name}
                    bilingual={bilingual}
                    maxLength={120}
                    error={errors[`menu.${ci}.items.${ii}.name.it`]}
                    onChange={(name) => setItem(ci, ii, { name })}
                  />
                  <PriceInput label="Prezzo" value={item.price} onChange={(price) => setItem(ci, ii, { price })} />
                </div>
                <BilingualInput
                  label="Descrizione"
                  value={item.description}
                  bilingual={bilingual}
                  maxLength={400}
                  onChange={(description) => setItem(ci, ii, { description })}
                />
                <details className="rounded-lg bg-paper/60 p-3">
                  <summary className="cursor-pointer text-sm font-medium">
                    Allergeni ed etichette
                    {item.allergens.length + item.tags.length > 0 && (
                      <span className="text-ink-soft"> · {item.allergens.length + item.tags.length} selezionati</span>
                    )}
                  </summary>
                  <div className="mt-3 space-y-3">
                    <ChipGroup
                      legend="Etichette"
                      options={(["signature", "vegetarian", "vegan", "spicy"] as const).map((t) => [t, it.tags[t]])}
                      selected={item.tags}
                      onChange={(tags) => setItem(ci, ii, { tags: tags as MenuItem["tags"] })}
                    />
                    <ChipGroup
                      legend="Allergeni"
                      options={ALLERGENS.map((a) => [a, it.allergens[a]])}
                      selected={item.allergens}
                      onChange={(allergens) => setItem(ci, ii, { allergens: allergens as MenuItem["allergens"] })}
                    />
                  </div>
                </details>
                <RowActions
                  index={ii}
                  count={category.items.length}
                  label={item.name.it}
                  onMove={(delta) =>
                    setMenu((m) => m.map((c, i) => (i === ci ? { ...c, items: moveItem(c.items, ii, delta) } : c)))
                  }
                  onRemove={() =>
                    setMenu((m) =>
                      m.map((c, i) => (i === ci ? { ...c, items: c.items.filter((_, j) => j !== ii) } : c)),
                    )
                  }
                />
              </li>
            ))}
          </ul>
          <div className="p-4">
            <button
              type="button"
              className={buttonClass.ghost}
              onClick={() =>
                setMenu((m) =>
                  m.map((c, i) =>
                    i === ci
                      ? {
                          ...c,
                          items: [...c.items, { id: newId(), name: { it: "Nuovo piatto" }, allergens: [], tags: [] }],
                        }
                      : c,
                  ),
                )
              }
            >
              + Aggiungi piatto
            </button>
          </div>
        </section>
      ))}
      <button
        type="button"
        className={buttonClass.secondary}
        onClick={() => setMenu((m) => [...m, { id: newId(), name: { it: "Nuova sezione" }, items: [] }])}
      >
        + Aggiungi sezione
      </button>
    </div>
  );
}

function ChipGroup({
  legend,
  options,
  selected,
  onChange,
}: {
  legend: string;
  options: (readonly [string, string])[];
  selected: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-semibold text-ink-soft">{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([value, label]) => (
          <label
            key={value}
            className="cursor-pointer rounded-full border border-ink/15 bg-white px-3 py-1 text-sm has-checked:border-enamel has-checked:bg-enamel has-checked:text-paper"
          >
            <input
              type="checkbox"
              className="sr-only"
              checked={selected.includes(value)}
              onChange={(e) => onChange(e.target.checked ? [...selected, value] : selected.filter((v) => v !== value))}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* ───────────────────────── Products ───────────────────────── */

export function ProductsTab(props: TabProps & { draft: ShopContent }) {
  const { draft, update, errors, bilingual } = props;
  const setCategories = (fn: (c: ShopContent["categories"]) => ShopContent["categories"]) =>
    update((d) => ({ ...(d as ShopContent), categories: fn((d as ShopContent).categories) }));
  const setProduct = (ci: number, pi: number, patch: Partial<ShopContent["categories"][number]["products"][number]>) =>
    setCategories((cats) =>
      cats.map((c, i) =>
        i === ci ? { ...c, products: c.products.map((p, j) => (j === pi ? { ...p, ...patch } : p)) } : c,
      ),
    );

  return (
    <div className="space-y-6">
      {draft.categories.map((category, ci) => (
        <section key={category.id} className="rounded-2xl border border-ink/10 bg-white">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 p-4">
            <div className="min-w-60 flex-1">
              <BilingualInput
                label="Categoria"
                required
                value={category.name}
                bilingual={bilingual}
                maxLength={80}
                error={errors[`categories.${ci}.name.it`]}
                onChange={(name) => setCategories((c) => c.map((x, i) => (i === ci ? { ...x, name } : x)))}
              />
            </div>
            <RowActions
              index={ci}
              count={draft.categories.length}
              label={category.name.it}
              onMove={(delta) => setCategories((c) => moveItem(c, ci, delta))}
              onRemove={() => {
                if (confirm(`Eliminare la categoria “${category.name.it}” e i suoi prodotti?`))
                  setCategories((c) => c.filter((_, i) => i !== ci));
              }}
            />
          </div>
          <ul className="divide-y divide-ink/10">
            {category.products.map((product, pi) => (
              <li key={product.id} className="grid gap-4 p-4 sm:grid-cols-[9rem_1fr]">
                <ImagePicker
                  {...props}
                  image={product.image}
                  label={`Foto di ${product.name.it}`}
                  onChange={(image) => setProduct(ci, pi, { image })}
                  compact
                />
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
                    <BilingualInput
                      label="Prodotto"
                      required
                      value={product.name}
                      bilingual={bilingual}
                      maxLength={120}
                      error={errors[`categories.${ci}.products.${pi}.name.it`]}
                      onChange={(name) => setProduct(ci, pi, { name })}
                    />
                    <PriceInput
                      label="Prezzo"
                      value={product.price}
                      onChange={(price) => setProduct(ci, pi, { price })}
                    />
                  </div>
                  <BilingualInput
                    label="Descrizione"
                    value={product.description}
                    bilingual={bilingual}
                    maxLength={400}
                    onChange={(description) => setProduct(ci, pi, { description })}
                  />
                  <RowActions
                    index={pi}
                    count={category.products.length}
                    label={product.name.it}
                    onMove={(delta) =>
                      setCategories((c) =>
                        c.map((x, i) => (i === ci ? { ...x, products: moveItem(x.products, pi, delta) } : x)),
                      )
                    }
                    onRemove={() =>
                      setCategories((c) =>
                        c.map((x, i) => (i === ci ? { ...x, products: x.products.filter((_, j) => j !== pi) } : x)),
                      )
                    }
                  />
                </div>
              </li>
            ))}
          </ul>
          <div className="p-4">
            <button
              type="button"
              className={buttonClass.ghost}
              onClick={() =>
                setCategories((c) =>
                  c.map((x, i) =>
                    i === ci ? { ...x, products: [...x.products, { id: newId(), name: { it: "Nuovo prodotto" } }] } : x,
                  ),
                )
              }
            >
              + Aggiungi prodotto
            </button>
          </div>
        </section>
      ))}
      <button
        type="button"
        className={buttonClass.secondary}
        onClick={() => setCategories((c) => [...c, { id: newId(), name: { it: "Nuova categoria" }, products: [] }])}
      >
        + Aggiungi categoria
      </button>
    </div>
  );
}

/* ───────────────────────── Photos ───────────────────────── */

export function PhotosTab(props: TabProps) {
  const { draft, update, bilingual } = props;
  return (
    <div className="space-y-10">
      <Fieldset legend="Foto principale">
        <ImagePicker
          {...props}
          image={draft.hero}
          label="Foto principale"
          onChange={(hero) => hero && update((d) => ({ ...d, hero }))}
          required
        />
        <BilingualInput
          label="Descrizione della foto"
          required
          value={draft.hero.alt}
          bilingual={bilingual}
          maxLength={200}
          onChange={(alt) => update((d) => ({ ...d, hero: { ...d.hero, alt } }))}
        />
      </Fieldset>

      <Fieldset legend="Galleria">
        <p className="text-sm text-ink-soft">Fino a 12 foto. La prima è la più grande.</p>
        <ul className="space-y-3">
          {draft.gallery.map((img, i) => (
            <li
              key={img.src + i}
              className="grid gap-4 rounded-2xl border border-ink/10 bg-white p-4 sm:grid-cols-[9rem_1fr]"
            >
              <ImagePicker
                {...props}
                image={img}
                label={`Foto ${i + 1}`}
                compact
                onChange={(next) =>
                  update((d) => ({
                    ...d,
                    gallery: next ? d.gallery.map((g, j) => (j === i ? next : g)) : d.gallery.filter((_, j) => j !== i),
                  }))
                }
              />
              <div className="space-y-3">
                <BilingualInput
                  label="Descrizione"
                  required
                  value={img.alt}
                  bilingual={bilingual}
                  maxLength={200}
                  onChange={(alt) =>
                    update((d) => ({ ...d, gallery: d.gallery.map((g, j) => (j === i ? { ...g, alt } : g)) }))
                  }
                />
                <RowActions
                  index={i}
                  count={draft.gallery.length}
                  label={`foto ${i + 1}`}
                  onMove={(delta) => update((d) => ({ ...d, gallery: moveItem(d.gallery, i, delta) }))}
                  onRemove={() => update((d) => ({ ...d, gallery: d.gallery.filter((_, j) => j !== i) }))}
                />
              </div>
            </li>
          ))}
        </ul>
        {draft.gallery.length < 12 && (
          <ImagePicker
            {...props}
            image={undefined}
            label="Aggiungi una foto alla galleria"
            onChange={(img) => img && update((d) => ({ ...d, gallery: [...d.gallery, img] }))}
          />
        )}
      </Fieldset>
    </div>
  );
}

function ImagePicker({
  siteId,
  readOnly,
  image,
  label,
  onChange,
  compact = false,
  required = false,
}: TabProps & {
  image: SiteImage | undefined;
  label: string;
  onChange: (image: SiteImage | undefined) => void;
  compact?: boolean;
  required?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  function upload(file: File) {
    setError(undefined);
    const form = new FormData();
    form.set("file", file);
    start(async () => {
      const result = await uploadImage(siteId, form);
      if (!result.ok) return setError(result.message);
      onChange({
        src: result.url,
        alt: image?.alt ?? { it: file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ") },
      });
    });
  }

  return (
    <div className="space-y-2">
      {image ? (
        <div
          className={`relative overflow-hidden rounded-xl border border-ink/10 bg-paper-deep ${compact ? "aspect-square" : "aspect-[16/9] max-w-md"}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- editor thumbnail, any origin */}
          <img src={image.src} alt="" className="size-full object-cover" />
        </div>
      ) : (
        !compact && null
      )}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        aria-label={label}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
          e.target.value = "";
        }}
      />
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          className={image ? buttonClass.ghost : buttonClass.secondary}
          disabled={pending}
          title={readOnly ? "Nel sito dimostrativo le foto non si caricano" : undefined}
          onClick={() => input.current?.click()}
        >
          {pending ? "Caricamento…" : image ? "Cambia" : compact ? "+ Foto" : `+ ${label}`}
        </button>
        {image && !required && (
          <button type="button" className={buttonClass.danger} onClick={() => onChange(undefined)}>
            Togli
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-alert">
          {error}
        </p>
      )}
    </div>
  );
}
