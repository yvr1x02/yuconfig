"use client";

import { buttonClass, Fieldset, inputClass, TextField } from "@/components/ui/form";
import { dict } from "@/content/i18n";
import { WEEKDAYS, type SiteContent } from "@/content/schema";
import { HOURS_PRESETS } from "@/content/presets";
import { BilingualInput, newId, type Errors } from "./shared";

const it = dict("it");
const timeInputClass = `${inputClass.replace("w-full", "")} w-32`;
const optional = (v: string) => v.trim() || undefined;

type Props = {
  draft: SiteContent;
  update: (fn: (d: SiteContent) => SiteContent) => void;
  errors: Errors;
};

export function AddressFields({ draft, update, errors }: Props) {
  const address = (patch: Partial<SiteContent["address"]>) =>
    update((d) => ({ ...d, address: { ...d.address, ...patch, lat: undefined, lng: undefined } }));
  return (
    <Fieldset legend="Indirizzo">
      <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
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
      <div className="grid gap-3 sm:grid-cols-[1fr_5rem]">
        <TextField
          label="Città"
          value={draft.address.city}
          onChange={(city) => address({ city })}
          error={errors["address.city"]}
        />
        <TextField
          label="Prov."
          value={draft.address.province}
          onChange={(p) => address({ province: p.toUpperCase() })}
          error={errors["address.province"]}
          maxLength={2}
        />
      </div>
    </Fieldset>
  );
}

export function ContactFields({ draft, update, errors }: Props) {
  const contact = (patch: Partial<SiteContent["contact"]>) =>
    update((d) => ({ ...d, contact: { ...d.contact, ...patch } }));
  return (
    <Fieldset legend="Contatti">
      <div className="grid gap-3 sm:grid-cols-2">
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
        <TextField
          label="Link per prenotare"
          type="url"
          hint="Se c'è, diventa il pulsante principale."
          value={draft.contact.bookingUrl ?? ""}
          onChange={(v) => contact({ bookingUrl: optional(v) })}
          error={errors["contact.bookingUrl"]}
        />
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
  );
}

export function FoodFields({ draft, update }: Props) {
  if (draft.sector !== "restaurant" && draft.sector !== "bar") return null;
  return (
    <Fieldset legend="Per Google">
      <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
        <TextField
          label="Tipo di cucina"
          hint="Separati da virgola, es. Toscana, Pesce"
          value={draft.cuisine.join(", ")}
          onChange={(v) =>
            update((d) => ({
              ...d,
              cuisine: v
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
                .slice(0, 5),
            }))
          }
        />
        <label className="block space-y-1.5">
          <span className="block text-sm font-medium">Prezzi</span>
          <select
            value={draft.priceRange ?? ""}
            onChange={(e) =>
              update((d) => ({ ...d, priceRange: (e.target.value || undefined) as SiteContent["priceRange"] }))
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
    </Fieldset>
  );
}

export function HoursEditor({ draft, update, errors }: Props) {
  const setDay = (day: (typeof WEEKDAYS)[number], ranges: SiteContent["hours"]["mon"]) =>
    update((d) => ({ ...d, hours: { ...d.hours, [day]: ranges } }));

  return (
    <Fieldset legend="Orario settimanale">
      <p className="text-sm text-ink-soft">
        Una fascia che finisce dopo mezzanotte (es. 19:00–01:00) vale fino alla notte del giorno dopo.
      </p>
      <label className="flex items-center gap-2 text-sm">
        <span className="shrink-0 font-medium">Parti da un modello</span>
        <select
          value=""
          className={inputClass}
          onChange={(e) => {
            const preset = HOURS_PRESETS.find((p) => p.id === e.target.value);
            if (preset && confirm(`Sostituire gli orari con “${preset.label}”?`))
              update((d) => ({ ...d, hours: structuredClone(preset.hours) }));
          }}
        >
          <option value="">Scegli…</option>
          {HOURS_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      <ul className="divide-y divide-ink/10 rounded-xl border border-ink/10 bg-white">
        {WEEKDAYS.map((day) => {
          const ranges = draft.hours[day];
          return (
            <li key={day} className="space-y-2 p-3">
              <div className="flex items-center justify-between">
                <span className="font-medium">{it.weekdays[day]}</span>
                <div className="flex gap-1">
                  {ranges.length < 4 && (
                    <button
                      type="button"
                      className={buttonClass.ghost}
                      onClick={() =>
                        setDay(day, [
                          ...ranges,
                          ranges.length ? { from: "19:00", to: "22:30" } : { from: "09:00", to: "13:00" },
                        ])
                      }
                    >
                      + Fascia
                    </button>
                  )}
                  {day === "mon" && (
                    <button
                      type="button"
                      className={buttonClass.ghost}
                      onClick={() =>
                        update((d) => ({
                          ...d,
                          hours: {
                            ...d.hours,
                            tue: [...d.hours.mon],
                            wed: [...d.hours.mon],
                            thu: [...d.hours.mon],
                            fri: [...d.hours.mon],
                          },
                        }))
                      }
                    >
                      Copia fino a venerdì
                    </button>
                  )}
                </div>
              </div>
              {ranges.length === 0 && <p className="text-sm text-ink-soft">Chiuso</p>}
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
            </li>
          );
        })}
      </ul>
    </Fieldset>
  );
}

export function ClosuresEditor({ draft, update, errors, bilingual }: Props & { bilingual: boolean }) {
  return (
    <Fieldset legend="Chiusure straordinarie">
      <p className="text-sm text-ink-soft">Ferie, lavori, festività. Tre settimane prima compaiono in cima al sito.</p>
      <ul className="space-y-3">
        {draft.closures.map((closure, i) => (
          <li key={closure.id} className="space-y-3 rounded-xl border border-ink/10 bg-white p-3">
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
  );
}
