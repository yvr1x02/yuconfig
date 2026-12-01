"use client";

import { buttonClass, inputClass } from "@/components/ui/form";
import type { SiteContent } from "@/content/schema";

export type Errors = Record<string, string>;
export type Update = (fn: (draft: SiteContent) => SiteContent) => void;

export const newId = () => Math.random().toString(36).slice(2, 10);

export function moveItem<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

/** Italian + optional English input pair. */
export function BilingualInput({
  label,
  value,
  onChange,
  bilingual,
  multiline = false,
  error,
  maxLength,
  required = false,
  placeholder,
}: {
  label: string;
  value: { it?: string; en?: string } | undefined;
  onChange: (value: { it: string; en?: string }) => void;
  bilingual: boolean;
  multiline?: boolean;
  error?: string;
  maxLength?: number;
  required?: boolean;
  placeholder?: string;
}) {
  const v = { it: value?.it ?? "", en: value?.en };
  const Tag = multiline ? "textarea" : "input";
  const extra = multiline ? { rows: 4 } : {};
  return (
    <div className="space-y-1.5">
      <span className="block text-sm font-medium">
        {label}
        {required && <span className="text-alert"> *</span>}
      </span>
      <div className={`grid gap-2 ${bilingual ? "sm:grid-cols-2" : ""}`}>
        <label className="relative block">
          <span className="sr-only">{label} in italiano</span>
          <Tag
            {...extra}
            value={v.it}
            maxLength={maxLength}
            placeholder={placeholder}
            aria-invalid={error ? true : undefined}
            onChange={(e) => onChange({ ...v, it: e.target.value })}
            className={`${inputClass} ${bilingual ? "pr-10" : ""}`}
          />
          {bilingual && <LangTag>IT</LangTag>}
        </label>
        {bilingual && (
          <label className="relative block">
            <span className="sr-only">{label} in inglese</span>
            <Tag
              {...extra}
              value={v.en ?? ""}
              maxLength={maxLength}
              placeholder="(facoltativo)"
              onChange={(e) => onChange({ ...v, en: e.target.value || undefined })}
              className={`${inputClass} pr-10`}
            />
            <LangTag>EN</LangTag>
          </label>
        )}
      </div>
      {error && <p className="text-xs font-medium text-alert">{error}</p>}
    </div>
  );
}

function LangTag({ children }: { children: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-2 right-2 rounded bg-ink/5 px-1.5 py-0.5 text-[0.65rem] font-semibold text-ink-soft"
    >
      {children}
    </span>
  );
}

export function RowActions({
  index,
  count,
  onMove,
  onRemove,
  label,
}: {
  index: number;
  count: number;
  onMove: (delta: number) => void;
  onRemove: () => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        className={buttonClass.ghost}
        disabled={index === 0}
        onClick={() => onMove(-1)}
        aria-label={`Sposta su: ${label}`}
      >
        ↑
      </button>
      <button
        type="button"
        className={buttonClass.ghost}
        disabled={index === count - 1}
        onClick={() => onMove(1)}
        aria-label={`Sposta giù: ${label}`}
      >
        ↓
      </button>
      <button type="button" className={buttonClass.danger} onClick={onRemove} aria-label={`Elimina: ${label}`}>
        Elimina
      </button>
    </div>
  );
}

export function PriceInput({
  value,
  onChange,
  label,
}: {
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  label: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm font-medium">{label}</span>
      <span className="relative block">
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step={0.5}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? undefined : Math.round(Number(e.target.value) * 100) / 100)}
          className={`${inputClass} pr-8`}
        />
        <span aria-hidden className="pointer-events-none absolute top-2 right-3 text-ink-soft">
          €
        </span>
      </span>
    </label>
  );
}
