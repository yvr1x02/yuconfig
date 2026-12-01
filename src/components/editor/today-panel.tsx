"use client";

import { useState } from "react";
import { useNow } from "@/components/site/use-now";
import { buttonClass, TextField } from "@/components/ui/form";
import { addDays, getOpenStatus, toZoned, upcomingClosures } from "@/content/hours";
import { dict, formatShortDate } from "@/content/i18n";
import { t, type BlockType, type SiteContent } from "@/content/schema";
import { BLOCK_INFO, defaultTitle } from "@/content/sectors";
import { newId } from "./shared";

const it = dict("it");

type Props = {
  draft: SiteContent;
  /** Apply a change and save it right away (one-tap actions). */
  quickSave: (fn: (d: SiteContent) => SiteContent, done: string) => void;
  pending: boolean;
  goToContent: (blockId: string) => void;
  goToHours: () => void;
};

/**
 * The first thing an owner sees: today's status and the changes they make
 * most often, one tap each. Designed for a phone.
 */
export function TodayPanel({ draft, quickSave, pending, goToContent, goToHours }: Props) {
  const now = useNow();
  const [range, setRange] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");

  const today = now ? toZoned(now).date : undefined;
  const status = now ? getOpenStatus(draft.hours, draft.closures, now) : undefined;
  const weekday = now ? toZoned(now).weekday : undefined;
  const todayRanges = weekday ? draft.hours[weekday] : [];
  const upcoming = now ? upcomingClosures(draft.closures, now, 60) : [];
  const closedToday = today ? draft.closures.some((c) => c.from <= today && today <= c.to) : false;

  const close = (start: string, end: string, label: string) =>
    quickSave(
      (d) => ({
        ...d,
        closures: [
          ...d.closures,
          { id: newId(), from: start, to: end, note: note.trim() ? { it: note.trim() } : undefined },
        ],
      }),
      label,
    );

  const shortcuts = draft.blocks
    .filter(
      (b) =>
        !b.hidden && (["menu", "products", "services", "gallery", "hero", "about"] as BlockType[]).includes(b.type),
    )
    .slice(0, 6);

  return (
    <div className="space-y-8">
      <section aria-labelledby="oggi-title" className="rounded-2xl border border-ink/10 bg-white p-5">
        <h2 id="oggi-title" className="text-xs font-semibold tracking-[0.16em] text-ink-soft uppercase">
          Oggi{weekday && `, ${it.weekdays[weekday].toLowerCase()}`}
        </h2>
        {status ? (
          <p className="mt-2 flex items-center gap-2 font-display text-3xl">
            <span aria-hidden className={`size-3 rounded-full ${status.open ? "bg-emerald-500" : "bg-ink/30"}`} />
            {status.open
              ? `Aperto, chiude alle ${status.closesAt}`
              : closedToday
                ? "Chiuso per chiusura straordinaria"
                : "Chiuso ora"}
          </p>
        ) : (
          <p className="mt-2 h-9" />
        )}
        <p className="mt-1 text-ink-soft">
          Orario di oggi: {todayRanges.length ? todayRanges.map((r) => `${r.from}–${r.to}`).join(" · ") : "chiuso"}.{" "}
          <button type="button" className="font-medium text-enamel underline underline-offset-2" onClick={goToHours}>
            Cambia gli orari
          </button>
        </p>
      </section>

      <section aria-labelledby="chiudi-title" className="space-y-3">
        <h2 id="chiudi-title" className="font-display text-3xl">
          Devi chiudere?
        </h2>
        <p className="text-sm text-ink-soft">Un tocco e il sito lo dice subito, con un avviso in cima.</p>
        <TextField
          label="Motivo (facoltativo)"
          value={note}
          placeholder="Es. ferie, lavori, festa patronale"
          onChange={setNote}
          maxLength={200}
        />
        <div className="grid gap-2 sm:grid-cols-3">
          <button
            type="button"
            className={buttonClass.secondary}
            disabled={!today || pending || closedToday}
            onClick={() => today && close(today, today, "Chiuso oggi: il sito è aggiornato.")}
          >
            Chiudi oggi
          </button>
          <button
            type="button"
            className={buttonClass.secondary}
            disabled={!today || pending}
            onClick={() => today && close(addDays(today, 1), addDays(today, 1), "Chiuso domani: il sito è aggiornato.")}
          >
            Chiudi domani
          </button>
          <button
            type="button"
            className={buttonClass.secondary}
            aria-expanded={range}
            onClick={() => setRange((v) => !v)}
          >
            Più giorni…
          </button>
        </div>
        {range && (
          <form
            className="flex flex-wrap items-end gap-3 rounded-2xl border border-ink/10 bg-white p-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!from || !to || to < from) return;
              close(from, to, "Chiusura salvata: il sito è aggiornato.");
              setRange(false);
              setFrom("");
              setTo("");
            }}
          >
            <TextField
              label="Dal"
              type="date"
              value={from}
              min={today}
              onChange={(v) => {
                setFrom(v);
                if (!to || to < v) setTo(v);
              }}
            />
            <TextField label="Al" type="date" value={to} min={from || today} onChange={setTo} />
            <button type="submit" className={buttonClass.primary} disabled={!from || !to || to < from || pending}>
              Salva chiusura
            </button>
          </form>
        )}
        {upcoming.length > 0 && (
          <ul className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white">
            {upcoming.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span>
                  <span className="font-medium">
                    {c.from === c.to
                      ? formatShortDate(c.from, "it")
                      : `${formatShortDate(c.from, "it")} – ${formatShortDate(c.to, "it")}`}
                  </span>
                  {t(c.note, "it") && <span className="text-ink-soft"> · {t(c.note, "it")}</span>}
                </span>
                <button
                  type="button"
                  className={buttonClass.danger}
                  disabled={pending}
                  onClick={() =>
                    quickSave(
                      (d) => ({ ...d, closures: d.closures.filter((x) => x.id !== c.id) }),
                      "Chiusura tolta: il sito è aggiornato.",
                    )
                  }
                >
                  Togli
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {shortcuts.length > 0 && (
        <section aria-labelledby="aggiorna-title" className="space-y-3">
          <h2 id="aggiorna-title" className="font-display text-3xl">
            Cosa vuoi aggiornare?
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {shortcuts.map((b) => (
              <li key={b.id}>
                <button
                  type="button"
                  onClick={() => goToContent(b.id)}
                  className="flex w-full items-center justify-between rounded-2xl border border-ink/10 bg-white px-4 py-3 text-left transition-colors hover:border-enamel"
                >
                  <span>
                    <span className="block font-semibold">
                      {t(b.title, "it") || defaultTitle(draft.sector, b.type, "it") || BLOCK_INFO[b.type].label}
                    </span>
                    <span className="block text-xs text-ink-soft">{BLOCK_INFO[b.type].description}</span>
                  </span>
                  <span aria-hidden>→</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
