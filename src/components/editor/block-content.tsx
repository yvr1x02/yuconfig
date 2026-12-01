"use client";

import { buttonClass, TextField } from "@/components/ui/form";
import { dict } from "@/content/i18n";
import {
  ALLERGENS,
  type Block,
  type BlockOf,
  type MenuCategory,
  type MenuItem,
  type ProductCategory,
  type ServiceCategory,
} from "@/content/schema";
import { ImageField } from "./image-field";
import { BilingualInput, moveItem, newId, PriceInput, RowActions } from "./shared";

const it = dict("it");

type EditorProps<B extends Block> = {
  block: B;
  onChange: (block: B) => void;
  bilingual: boolean;
  /** Error for a path relative to this block, e.g. "tagline.it". */
  error: (path: string) => string | undefined;
};

/** Content fields of a block. Structure (type, variant, order) is edited elsewhere. */
export function BlockContentEditor(props: EditorProps<Block>) {
  const { block } = props;
  switch (block.type) {
    case "hero":
      return <HeroEditor {...(props as EditorProps<BlockOf<"hero">>)} />;
    case "about":
      return <AboutEditor {...(props as EditorProps<BlockOf<"about">>)} />;
    case "menu":
      return <MenuEditor {...(props as EditorProps<BlockOf<"menu">>)} />;
    case "products":
      return <ProductsEditor {...(props as EditorProps<BlockOf<"products">>)} />;
    case "services":
      return <ServicesEditor {...(props as EditorProps<BlockOf<"services">>)} />;
    case "gallery":
      return <GalleryEditor {...(props as EditorProps<BlockOf<"gallery">>)} />;
    case "info":
      return (
        <div className="space-y-4">
          <TitleField {...props} />
          <p className="text-sm text-ink-soft">
            Orari, indirizzo e contatti si modificano nella scheda dell&apos;attività.
          </p>
        </div>
      );
    case "text":
      return <TextEditor {...(props as EditorProps<BlockOf<"text">>)} />;
    case "quote":
      return <QuoteEditor {...(props as EditorProps<BlockOf<"quote">>)} />;
    case "banner":
      return <BannerEditor {...(props as EditorProps<BlockOf<"banner">>)} />;
  }
}

function TitleField({
  block,
  onChange,
  bilingual,
  label = "Titolo della sezione",
}: EditorProps<Block> & { label?: string }) {
  return (
    <BilingualInput
      label={label}
      value={block.title}
      bilingual={bilingual}
      maxLength={120}
      placeholder="Titolo predefinito"
      onChange={(title) => onChange({ ...block, title: title.it || title.en ? title : undefined })}
    />
  );
}

function HeroEditor({ block, onChange, bilingual, error }: EditorProps<BlockOf<"hero">>) {
  return (
    <div className="space-y-5">
      <TitleField
        block={block}
        onChange={onChange as (b: Block) => void}
        bilingual={bilingual}
        error={error}
        label="Titolo (vuoto = nome dell'attività)"
      />
      <BilingualInput
        label="Frase di apertura"
        required
        value={block.tagline}
        bilingual={bilingual}
        maxLength={160}
        error={error("tagline.it")}
        onChange={(tagline) => onChange({ ...block, tagline })}
      />
      <ImageField label="Foto" image={block.image} onChange={(image) => onChange({ ...block, image })} />
      {block.image && (
        <BilingualInput
          label="Descrizione della foto"
          required
          value={block.image.alt}
          bilingual={bilingual}
          maxLength={200}
          error={error("image.alt.it")}
          onChange={(alt) => onChange({ ...block, image: { ...block.image!, alt } })}
        />
      )}
      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-enamel"
          checked={block.showStatus}
          onChange={(e) => onChange({ ...block, showStatus: e.target.checked })}
        />
        Mostra “aperto ora”
      </label>
    </div>
  );
}

function AboutEditor({ block, onChange, bilingual, error }: EditorProps<BlockOf<"about">>) {
  return (
    <div className="space-y-5">
      <TitleField block={block} onChange={onChange as (b: Block) => void} bilingual={bilingual} error={error} />
      <BilingualInput
        label="Testo"
        required
        multiline
        value={block.text}
        bilingual={bilingual}
        maxLength={2000}
        error={error("text.it")}
        onChange={(text) => onChange({ ...block, text })}
      />
      <ImageField
        label="Foto (variante “Con foto”)"
        image={block.image}
        onChange={(image) => onChange({ ...block, image })}
      />
    </div>
  );
}

function TextEditor({ block, onChange, bilingual, error }: EditorProps<BlockOf<"text">>) {
  return (
    <div className="space-y-5">
      <TitleField
        block={block}
        onChange={onChange as (b: Block) => void}
        bilingual={bilingual}
        error={error}
        label="Titolo (facoltativo)"
      />
      <BilingualInput
        label="Testo"
        required
        multiline
        value={block.text}
        bilingual={bilingual}
        maxLength={3000}
        error={error("text.it")}
        onChange={(text) => onChange({ ...block, text })}
      />
      <p className="text-xs text-ink-soft">Lascia una riga vuota per andare a capo con un nuovo paragrafo.</p>
    </div>
  );
}

function QuoteEditor({ block, onChange, bilingual, error }: EditorProps<BlockOf<"quote">>) {
  return (
    <div className="space-y-5">
      <BilingualInput
        label="Citazione"
        required
        multiline
        value={block.text}
        bilingual={bilingual}
        maxLength={600}
        error={error("text.it")}
        onChange={(text) => onChange({ ...block, text })}
      />
      <TextField
        label="Autore"
        value={block.author ?? ""}
        maxLength={80}
        onChange={(author) => onChange({ ...block, author: author.trim() ? author : undefined })}
      />
    </div>
  );
}

function BannerEditor({ block, onChange, bilingual, error }: EditorProps<BlockOf<"banner">>) {
  return (
    <div className="space-y-5">
      <BilingualInput
        label="Messaggio"
        required
        value={block.text}
        bilingual={bilingual}
        maxLength={200}
        error={error("text.it")}
        onChange={(text) => onChange({ ...block, text })}
      />
      <BilingualInput
        label="Testo del pulsante (facoltativo)"
        value={block.linkLabel}
        bilingual={bilingual}
        maxLength={40}
        onChange={(linkLabel) => onChange({ ...block, linkLabel })}
      />
      <TextField
        label="Link del pulsante"
        type="url"
        value={block.linkUrl ?? ""}
        error={error("linkUrl")}
        onChange={(v) => onChange({ ...block, linkUrl: v.trim() || undefined })}
      />
    </div>
  );
}

function GalleryEditor({ block, onChange, bilingual, error }: EditorProps<BlockOf<"gallery">>) {
  const set = (images: BlockOf<"gallery">["images"]) => onChange({ ...block, images });
  return (
    <div className="space-y-5">
      <TitleField
        block={block}
        onChange={onChange as (b: Block) => void}
        bilingual={bilingual}
        error={error}
        label="Titolo (facoltativo)"
      />
      <ul className="space-y-3">
        {block.images.map((img, i) => (
          <li key={img.src + i} className="space-y-3 rounded-xl border border-ink/10 bg-white p-3">
            <ImageField
              label={`Foto ${i + 1}`}
              image={img}
              required
              compact
              onChange={(next) => next && set(block.images.map((g, j) => (j === i ? next : g)))}
            />
            <BilingualInput
              label="Descrizione"
              required
              value={img.alt}
              bilingual={bilingual}
              maxLength={200}
              error={error(`images.${i}.alt.it`)}
              onChange={(alt) => set(block.images.map((g, j) => (j === i ? { ...g, alt } : g)))}
            />
            <RowActions
              index={i}
              count={block.images.length}
              label={`foto ${i + 1}`}
              onMove={(delta) => set(moveItem(block.images, i, delta))}
              onRemove={() => set(block.images.filter((_, j) => j !== i))}
            />
          </li>
        ))}
      </ul>
      {block.images.length < 16 && (
        <ImageField
          label="Aggiungi una foto"
          image={undefined}
          onChange={(img) => img && set([...block.images, img])}
        />
      )}
    </div>
  );
}

/* ───────────── Catalog editors (menu, products, services) ───────────── */

function CategoryShell({
  name,
  onName,
  index,
  count,
  onMove,
  onRemove,
  bilingual,
  error,
  children,
  addLabel,
  onAdd,
}: {
  name: { it: string; en?: string };
  onName: (name: { it: string; en?: string }) => void;
  index: number;
  count: number;
  onMove: (delta: number) => void;
  onRemove: () => void;
  bilingual: boolean;
  error?: string;
  children: React.ReactNode;
  addLabel: string;
  onAdd: () => void;
}) {
  return (
    <section className="rounded-xl border border-ink/10 bg-white">
      <div className="space-y-2 border-b border-ink/10 p-3">
        <BilingualInput
          label="Gruppo"
          required
          value={name}
          bilingual={bilingual}
          maxLength={80}
          error={error}
          onChange={onName}
        />
        <RowActions
          index={index}
          count={count}
          label={name.it}
          onMove={onMove}
          onRemove={() => {
            if (confirm(`Eliminare “${name.it}” e tutto quello che contiene?`)) onRemove();
          }}
        />
      </div>
      <ul className="divide-y divide-ink/10">{children}</ul>
      <div className="p-3">
        <button type="button" className={buttonClass.ghost} onClick={onAdd}>
          + {addLabel}
        </button>
      </div>
    </section>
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
  onChange: (v: string[]) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-semibold text-ink-soft">{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([value, label]) => (
          <label
            key={value}
            className="cursor-pointer rounded-full border border-ink/15 bg-white px-2.5 py-0.5 text-xs has-checked:border-enamel has-checked:bg-enamel has-checked:text-paper"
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

/** Shared list logic for categories with items. */
function useCategories<C extends { id: string }>(categories: C[], set: (c: C[]) => void) {
  return {
    update: (ci: number, patch: Partial<C>) => set(categories.map((c, i) => (i === ci ? { ...c, ...patch } : c))),
    move: (ci: number, delta: number) => set(moveItem(categories, ci, delta)),
    remove: (ci: number) => set(categories.filter((_, i) => i !== ci)),
  };
}

function MenuEditor({ block, onChange, bilingual, error }: EditorProps<BlockOf<"menu">>) {
  const set = (categories: MenuCategory[]) => onChange({ ...block, categories });
  const cats = useCategories(block.categories, set);
  const setItem = (ci: number, ii: number, patch: Partial<MenuItem>) =>
    cats.update(ci, { items: block.categories[ci].items.map((x, j) => (j === ii ? { ...x, ...patch } : x)) });

  return (
    <div className="space-y-5">
      <TitleField block={block} onChange={onChange as (b: Block) => void} bilingual={bilingual} error={error} />
      {block.categories.map((category, ci) => (
        <CategoryShell
          key={category.id}
          name={category.name}
          onName={(name) => cats.update(ci, { name })}
          index={ci}
          count={block.categories.length}
          onMove={(d) => cats.move(ci, d)}
          onRemove={() => cats.remove(ci)}
          bilingual={bilingual}
          error={error(`categories.${ci}.name.it`)}
          addLabel="Piatto"
          onAdd={() =>
            cats.update(ci, {
              items: [...category.items, { id: newId(), name: { it: "Nuovo piatto" }, allergens: [], tags: [] }],
            })
          }
        >
          {category.items.map((item, ii) => (
            <li key={item.id} className="space-y-3 p-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
                <BilingualInput
                  label="Piatto"
                  required
                  value={item.name}
                  bilingual={bilingual}
                  maxLength={120}
                  error={error(`categories.${ci}.items.${ii}.name.it`)}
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
              <details className="rounded-lg bg-paper/60 p-2.5">
                <summary className="cursor-pointer text-sm font-medium">
                  Allergeni ed etichette
                  {item.allergens.length + item.tags.length > 0 && (
                    <span className="text-ink-soft"> · {item.allergens.length + item.tags.length}</span>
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
                onMove={(d) => cats.update(ci, { items: moveItem(category.items, ii, d) })}
                onRemove={() => cats.update(ci, { items: category.items.filter((_, j) => j !== ii) })}
              />
            </li>
          ))}
        </CategoryShell>
      ))}
      <button
        type="button"
        className={buttonClass.secondary}
        onClick={() => set([...block.categories, { id: newId(), name: { it: "Nuovo gruppo" }, items: [] }])}
      >
        + Gruppo di piatti
      </button>
      <BilingualInput
        label="Nota in fondo (facoltativa)"
        value={block.note}
        bilingual={bilingual}
        maxLength={300}
        onChange={(note) => onChange({ ...block, note })}
      />
    </div>
  );
}

function ProductsEditor({ block, onChange, bilingual, error }: EditorProps<BlockOf<"products">>) {
  const set = (categories: ProductCategory[]) => onChange({ ...block, categories });
  const cats = useCategories(block.categories, set);
  type P = ProductCategory["products"][number];
  const setProduct = (ci: number, pi: number, patch: Partial<P>) =>
    cats.update(ci, { products: block.categories[ci].products.map((x, j) => (j === pi ? { ...x, ...patch } : x)) });

  return (
    <div className="space-y-5">
      <TitleField block={block} onChange={onChange as (b: Block) => void} bilingual={bilingual} error={error} />
      {block.categories.map((category, ci) => (
        <CategoryShell
          key={category.id}
          name={category.name}
          onName={(name) => cats.update(ci, { name })}
          index={ci}
          count={block.categories.length}
          onMove={(d) => cats.move(ci, d)}
          onRemove={() => cats.remove(ci)}
          bilingual={bilingual}
          error={error(`categories.${ci}.name.it`)}
          addLabel="Elemento"
          onAdd={() =>
            cats.update(ci, { products: [...category.products, { id: newId(), name: { it: "Nuovo elemento" } }] })
          }
        >
          {category.products.map((p, pi) => (
            <li key={p.id} className="space-y-3 p-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
                <BilingualInput
                  label="Nome"
                  required
                  value={p.name}
                  bilingual={bilingual}
                  maxLength={120}
                  error={error(`categories.${ci}.products.${pi}.name.it`)}
                  onChange={(name) => setProduct(ci, pi, { name })}
                />
                <PriceInput label="Prezzo" value={p.price} onChange={(price) => setProduct(ci, pi, { price })} />
              </div>
              <BilingualInput
                label="Descrizione"
                value={p.description}
                bilingual={bilingual}
                maxLength={400}
                onChange={(description) => setProduct(ci, pi, { description })}
              />
              <ImageField label="Foto" compact image={p.image} onChange={(image) => setProduct(ci, pi, { image })} />
              <RowActions
                index={pi}
                count={category.products.length}
                label={p.name.it}
                onMove={(d) => cats.update(ci, { products: moveItem(category.products, pi, d) })}
                onRemove={() => cats.update(ci, { products: category.products.filter((_, j) => j !== pi) })}
              />
            </li>
          ))}
        </CategoryShell>
      ))}
      <button
        type="button"
        className={buttonClass.secondary}
        onClick={() => set([...block.categories, { id: newId(), name: { it: "Nuovo gruppo" }, products: [] }])}
      >
        + Gruppo
      </button>
    </div>
  );
}

function ServicesEditor({ block, onChange, bilingual, error }: EditorProps<BlockOf<"services">>) {
  const set = (categories: ServiceCategory[]) => onChange({ ...block, categories });
  const cats = useCategories(block.categories, set);
  type S = ServiceCategory["services"][number];
  const setService = (ci: number, si: number, patch: Partial<S>) =>
    cats.update(ci, { services: block.categories[ci].services.map((x, j) => (j === si ? { ...x, ...patch } : x)) });

  return (
    <div className="space-y-5">
      <TitleField block={block} onChange={onChange as (b: Block) => void} bilingual={bilingual} error={error} />
      {block.categories.map((category, ci) => (
        <CategoryShell
          key={category.id}
          name={category.name}
          onName={(name) => cats.update(ci, { name })}
          index={ci}
          count={block.categories.length}
          onMove={(d) => cats.move(ci, d)}
          onRemove={() => cats.remove(ci)}
          bilingual={bilingual}
          error={error(`categories.${ci}.name.it`)}
          addLabel="Servizio"
          onAdd={() =>
            cats.update(ci, {
              services: [...category.services, { id: newId(), name: { it: "Nuovo servizio" }, priceFrom: false }],
            })
          }
        >
          {category.services.map((s, si) => (
            <li key={s.id} className="space-y-3 p-3">
              <BilingualInput
                label="Servizio"
                required
                value={s.name}
                bilingual={bilingual}
                maxLength={120}
                error={error(`categories.${ci}.services.${si}.name.it`)}
                onChange={(name) => setService(ci, si, { name })}
              />
              <div className="grid grid-cols-2 gap-3">
                <PriceInput label="Prezzo" value={s.price} onChange={(price) => setService(ci, si, { price })} />
                <TextField
                  label="Durata (minuti)"
                  type="number"
                  min={5}
                  step={5}
                  value={s.durationMinutes?.toString() ?? ""}
                  onChange={(v) =>
                    setService(ci, si, { durationMinutes: v ? Math.max(1, Math.round(Number(v))) : undefined })
                  }
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-enamel"
                  checked={s.priceFrom}
                  onChange={(e) => setService(ci, si, { priceFrom: e.target.checked })}
                />
                Prezzo “a partire da”
              </label>
              <BilingualInput
                label="Descrizione"
                value={s.description}
                bilingual={bilingual}
                maxLength={400}
                onChange={(description) => setService(ci, si, { description })}
              />
              <RowActions
                index={si}
                count={category.services.length}
                label={s.name.it}
                onMove={(d) => cats.update(ci, { services: moveItem(category.services, si, d) })}
                onRemove={() => cats.update(ci, { services: category.services.filter((_, j) => j !== si) })}
              />
            </li>
          ))}
        </CategoryShell>
      ))}
      <button
        type="button"
        className={buttonClass.secondary}
        onClick={() => set([...block.categories, { id: newId(), name: { it: "Nuovo gruppo" }, services: [] }])}
      >
        + Gruppo
      </button>
      <BilingualInput
        label="Nota in fondo (facoltativa)"
        value={block.note}
        bilingual={bilingual}
        maxLength={300}
        onChange={(note) => onChange({ ...block, note })}
      />
    </div>
  );
}
