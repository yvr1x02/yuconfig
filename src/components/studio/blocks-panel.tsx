"use client";

import { useState } from "react";
import { BlockContentEditor } from "@/components/editor/block-content";
import { moveItem } from "@/components/editor/shared";
import { buttonClass } from "@/components/ui/form";
import { createBlock, duplicateBlock } from "@/content/block-factory";
import { BLOCK_TYPES, t, type Block, type SiteContent } from "@/content/schema";
import { BLOCK_INFO, defaultTitle } from "@/content/sectors";
import { Segmented } from "./style-editor";

type Props = {
  draft: SiteContent;
  update: (fn: (d: SiteContent) => SiteContent) => void;
  selectedId?: string;
  onSelect: (id: string | undefined) => void;
  errors: Record<string, string>;
};

function blockName(block: Block, draft: SiteContent) {
  const custom = t(block.title, "it");
  if (custom) return custom;
  if (block.type === "text" || block.type === "quote" || block.type === "banner") {
    const text = "text" in block ? t(block.text, "it") : "";
    return text.length > 32 ? `${text.slice(0, 32)}…` : text || BLOCK_INFO[block.type].label;
  }
  return defaultTitle(draft.sector, block.type, "it") || BLOCK_INFO[block.type].label;
}

/** The page as a list of sections: select, reorder, hide, add. */
export function BlocksPanel({ draft, update, selectedId, onSelect, errors }: Props) {
  const [adding, setAdding] = useState(false);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const selectedIndex = draft.blocks.findIndex((b) => b.id === selectedId);
  const setBlocks = (fn: (blocks: Block[]) => Block[]) => update((d) => ({ ...d, blocks: fn(d.blocks) }));

  if (selectedIndex >= 0) {
    return (
      <BlockInspector
        draft={draft}
        index={selectedIndex}
        setBlocks={setBlocks}
        onClose={() => onSelect(undefined)}
        onSelect={onSelect}
        errors={errors}
      />
    );
  }

  const errorCount = (i: number) => Object.keys(errors).filter((p) => p.startsWith(`blocks.${i}.`)).length;

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">
        Trascina per riordinare, clicca per modificare. Puoi cliccare anche sulle sezioni nell&apos;anteprima.
      </p>
      <ol className="space-y-1.5">
        {draft.blocks.map((block, i) => (
          <li
            key={block.id}
            draggable
            onDragStart={() => setDragFrom(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragFrom !== null && dragFrom !== i) {
                setBlocks((blocks) => {
                  const copy = [...blocks];
                  const [moved] = copy.splice(dragFrom, 1);
                  copy.splice(i, 0, moved);
                  return copy;
                });
              }
              setDragFrom(null);
            }}
            onDragEnd={() => setDragFrom(null)}
            className={`group flex items-center gap-2 rounded-xl border bg-white px-2 py-1.5 ${dragFrom === i ? "border-enamel opacity-60" : "border-ink/10"} ${block.hidden ? "opacity-60" : ""}`}
          >
            <span aria-hidden className="cursor-grab px-1 text-ink-soft select-none">
              ⋮⋮
            </span>
            <button type="button" className="min-w-0 flex-1 py-1 text-left" onClick={() => onSelect(block.id)}>
              <span className="block truncate font-medium">
                {blockName(block, draft)}
                {errorCount(i) > 0 && (
                  <span
                    className="ml-2 rounded-full bg-alert px-1.5 text-[0.7rem] text-white"
                    aria-label={`${errorCount(i)} errori`}
                  >
                    {errorCount(i)}
                  </span>
                )}
              </span>
              <span className="block text-xs text-ink-soft">
                {BLOCK_INFO[block.type].label} · {BLOCK_INFO[block.type].variants[block.variant]}
                {block.hidden && " · nascosta"}
              </span>
            </button>
            <div className="flex shrink-0 items-center">
              <button
                type="button"
                className={buttonClass.ghost}
                disabled={i === 0}
                onClick={() => setBlocks((b) => moveItem(b, i, -1))}
                aria-label="Sposta su"
              >
                ↑
              </button>
              <button
                type="button"
                className={buttonClass.ghost}
                disabled={i === draft.blocks.length - 1}
                onClick={() => setBlocks((b) => moveItem(b, i, 1))}
                aria-label="Sposta giù"
              >
                ↓
              </button>
            </div>
          </li>
        ))}
      </ol>

      {adding ? (
        <div className="rounded-xl border border-ink/10 bg-white p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold">Aggiungi una sezione</span>
            <button type="button" className={buttonClass.ghost} onClick={() => setAdding(false)}>
              Chiudi
            </button>
          </div>
          <ul className="grid grid-cols-2 gap-2">
            {BLOCK_TYPES.map((type) => (
              <li key={type}>
                <button
                  type="button"
                  className="h-full w-full rounded-lg border border-ink/10 p-2.5 text-left transition-colors hover:border-enamel hover:bg-enamel/5"
                  onClick={() => {
                    const block = createBlock(type, draft.sector, draft.blocks);
                    // New sections go before the hours block, which reads best at the end.
                    setBlocks((blocks) => {
                      const infoIndex = blocks.findIndex((b) => b.type === "info");
                      const at = infoIndex >= 0 ? infoIndex : blocks.length;
                      return [...blocks.slice(0, at), block, ...blocks.slice(at)];
                    });
                    setAdding(false);
                    onSelect(block.id);
                  }}
                >
                  <span className="block text-sm font-medium">{BLOCK_INFO[type].label}</span>
                  <span className="block text-xs leading-snug text-ink-soft">{BLOCK_INFO[type].description}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <button type="button" className={`${buttonClass.secondary} w-full`} onClick={() => setAdding(true)}>
          + Aggiungi sezione
        </button>
      )}
    </div>
  );
}

function BlockInspector({
  draft,
  index,
  setBlocks,
  onClose,
  onSelect,
  errors,
}: {
  draft: SiteContent;
  index: number;
  setBlocks: (fn: (blocks: Block[]) => Block[]) => void;
  onClose: () => void;
  onSelect: (id: string | undefined) => void;
  errors: Record<string, string>;
}) {
  const block = draft.blocks[index];
  const info = BLOCK_INFO[block.type];
  const replace = (next: Block) => setBlocks((blocks) => blocks.map((b, i) => (i === index ? next : b)));
  const heroCount = draft.blocks.filter((b) => b.type === "hero").length;

  return (
    <div className="space-y-6">
      <button type="button" className={buttonClass.ghost} onClick={onClose}>
        ← Tutte le sezioni
      </button>
      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-ink-soft uppercase">{info.label}</p>
        <h2 className="font-display text-3xl leading-tight">{blockName(block, draft)}</h2>
      </div>

      <div className="space-y-3 rounded-xl border border-ink/10 bg-white p-3">
        <Segmented
          label="Variante"
          value={block.variant}
          options={Object.entries(info.variants) as [string, string][]}
          onChange={(variant) => replace({ ...block, variant } as Block)}
        />
        <div className="flex flex-wrap gap-1 border-t border-ink/10 pt-3">
          <button
            type="button"
            className={buttonClass.ghost}
            onClick={() => replace({ ...block, hidden: !block.hidden })}
          >
            {block.hidden ? "Mostra sul sito" : "Nascondi"}
          </button>
          <button
            type="button"
            className={buttonClass.ghost}
            onClick={() => {
              const copy = duplicateBlock(block, draft.blocks);
              setBlocks((blocks) => [...blocks.slice(0, index + 1), copy, ...blocks.slice(index + 1)]);
              onSelect(copy.id);
            }}
          >
            Duplica
          </button>
          <button
            type="button"
            className={buttonClass.danger}
            disabled={block.type === "hero" && heroCount === 1}
            title={block.type === "hero" && heroCount === 1 ? "Serve almeno un'apertura" : undefined}
            onClick={() => {
              if (!confirm(`Eliminare la sezione “${blockName(block, draft)}”?`)) return;
              setBlocks((blocks) => blocks.filter((_, i) => i !== index));
              onClose();
            }}
          >
            Elimina
          </button>
        </div>
      </div>

      <BlockContentEditor
        block={block}
        onChange={replace}
        bilingual={draft.locales.includes("en")}
        error={(path) => errors[`blocks.${index}.${path}`]}
      />
    </div>
  );
}
