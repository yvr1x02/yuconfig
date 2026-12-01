"use client";

import { useState } from "react";
import { BlockContentEditor } from "@/components/editor/block-content";
import { moveItem } from "@/components/editor/shared";
import { buttonClass } from "@/components/ui/form";
import { createBlock, duplicateBlock } from "@/content/block-factory";
import { BLOCK_TYPES, t, type Block, type BlockType, type SiteContent } from "@/content/schema";
import { BLOCK_INFO, defaultTitle } from "@/content/sectors";
import { Segmented } from "./style-editor";

type Updater = (fn: (d: SiteContent) => SiteContent) => void;

type Props = {
  draft: SiteContent;
  /** Content edits: quick successive edits merge into one undo step. */
  update: Updater;
  /** Structural changes (move, add, delete, variant): always their own undo step. */
  commit: Updater;
  selectedId?: string;
  onSelect: (id: string | undefined) => void;
  onHover: (id: string | undefined) => void;
  /** Where the "add section" picker inserts; null = picker closed. */
  insertAt: number | null;
  setInsertAt: (index: number | null) => void;
  errors: Record<string, string>;
};

export function blockName(block: Block, draft: SiteContent) {
  const custom = t(block.title, "it");
  if (custom) return custom;
  if (block.type === "text" || block.type === "quote" || block.type === "banner") {
    const text = "text" in block ? t(block.text, "it") : "";
    return text.length > 32 ? `${text.slice(0, 32)}…` : text || BLOCK_INFO[block.type].label;
  }
  return defaultTitle(draft.sector, block.type, "it") || BLOCK_INFO[block.type].label;
}

/** The page as a list of sections: select, reorder, hide, add. */
export function BlocksPanel({
  draft,
  update,
  commit,
  selectedId,
  onSelect,
  onHover,
  insertAt,
  setInsertAt,
  errors,
}: Props) {
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const selectedIndex = draft.blocks.findIndex((b) => b.id === selectedId);
  const setBlocks = (fn: (blocks: Block[]) => Block[]) => commit((d) => ({ ...d, blocks: fn(d.blocks) }));
  const editBlocks = (fn: (blocks: Block[]) => Block[]) => update((d) => ({ ...d, blocks: fn(d.blocks) }));

  if (insertAt !== null) {
    return (
      <AddBlockPicker
        draft={draft}
        onCancel={() => setInsertAt(null)}
        onPick={(type) => {
          const block = createBlock(type, draft.sector, draft.blocks);
          setBlocks((blocks) => [...blocks.slice(0, insertAt), block, ...blocks.slice(insertAt)]);
          setInsertAt(null);
          onSelect(block.id);
        }}
      />
    );
  }

  if (selectedIndex >= 0) {
    return (
      <BlockInspector
        draft={draft}
        index={selectedIndex}
        setBlocks={setBlocks}
        editBlocks={editBlocks}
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
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(i);
            }}
            onMouseEnter={() => onHover(block.id)}
            onMouseLeave={() => onHover(undefined)}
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
              setDragOver(null);
            }}
            onDragEnd={() => {
              setDragFrom(null);
              setDragOver(null);
            }}
            className={`group flex items-center gap-2 rounded-xl border bg-white px-2 py-1.5 transition-shadow ${dragFrom === i ? "border-enamel opacity-60" : "border-ink/10"} ${dragOver === i && dragFrom !== null && dragFrom !== i ? "ring-2 ring-enamel" : ""} ${block.hidden ? "opacity-60" : ""}`}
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

      <button
        type="button"
        className={`${buttonClass.secondary} w-full`}
        onClick={() => {
          // New sections go before the hours block, which reads best at the end.
          const infoIndex = draft.blocks.findIndex((b) => b.type === "info");
          setInsertAt(infoIndex >= 0 ? infoIndex : draft.blocks.length);
        }}
      >
        + Aggiungi sezione
      </button>
      <p className="text-xs text-ink-soft">
        Scorciatoie: <kbd className="rounded bg-ink/5 px-1">⌘/Ctrl Z</kbd> annulla,{" "}
        <kbd className="rounded bg-ink/5 px-1">⌘/Ctrl ⇧ Z</kbd> ripeti, <kbd className="rounded bg-ink/5 px-1">Esc</kbd>{" "}
        torna all&apos;elenco.
      </p>
    </div>
  );
}

function AddBlockPicker({
  draft,
  onPick,
  onCancel,
}: {
  draft: SiteContent;
  onPick: (type: BlockType) => void;
  onCancel: () => void;
}) {
  const used = new Set(draft.blocks.map((b) => b.type));
  return (
    <div className="space-y-4">
      <button type="button" className={buttonClass.ghost} onClick={onCancel}>
        ← Annulla
      </button>
      <h2 className="font-display text-3xl">Che sezione aggiungi?</h2>
      <ul className="grid grid-cols-2 gap-2">
        {BLOCK_TYPES.map((type) => (
          <li key={type}>
            <button
              type="button"
              className="h-full w-full rounded-xl border border-ink/10 bg-white p-3 text-left transition-colors hover:border-enamel hover:bg-enamel/5"
              onClick={() => onPick(type)}
            >
              <span className="block font-medium">{BLOCK_INFO[type].label}</span>
              <span className="block text-xs leading-snug text-ink-soft">{BLOCK_INFO[type].description}</span>
              {used.has(type) && (
                <span className="mt-1 block text-[0.7rem] text-ink-soft">Già presente: ne aggiungi un&apos;altra</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BlockInspector({
  draft,
  index,
  setBlocks,
  editBlocks,
  onClose,
  onSelect,
  errors,
}: {
  draft: SiteContent;
  index: number;
  setBlocks: (fn: (blocks: Block[]) => Block[]) => void;
  editBlocks: (fn: (blocks: Block[]) => Block[]) => void;
  onClose: () => void;
  onSelect: (id: string | undefined) => void;
  errors: Record<string, string>;
}) {
  const block = draft.blocks[index];
  const info = BLOCK_INFO[block.type];
  const replace = (next: Block) => setBlocks((blocks) => blocks.map((b, i) => (i === index ? next : b)));
  const edit = (next: Block) => editBlocks((blocks) => blocks.map((b, i) => (i === index ? next : b)));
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
        onChange={edit}
        bilingual={draft.locales.includes("en")}
        error={(path) => errors[`blocks.${index}.${path}`]}
      />
    </div>
  );
}
