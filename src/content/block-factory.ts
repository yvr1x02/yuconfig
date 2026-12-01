import { SECTOR_STARTERS } from "./demo";
import type { Block, BlockType, Sector, SiteContent } from "./schema";

export const newBlockId = (type: BlockType, existing: { id: string }[]) => {
  const ids = new Set(existing.map((b) => b.id));
  if (!ids.has(type)) return type;
  for (let n = 2; ; n++) if (!ids.has(`${type}-${n}`)) return `${type}-${n}`;
};

/** A new block with sensible placeholder content for the sector. */
export function createBlock(type: BlockType, sector: Sector, existing: { id: string }[]): Block {
  const id = newBlockId(type, existing);
  // Reuse the sector starter's own block when it has one: realistic content to edit.
  const fromStarter = SECTOR_STARTERS[sector].blocks.find((b) => b.type === type);
  if (fromStarter) return { ...structuredClone(fromStarter), id, hidden: false, title: undefined } as Block;

  switch (type) {
    case "hero":
      return {
        id,
        type,
        variant: "centered",
        hidden: false,
        showStatus: true,
        tagline: { it: "Una frase che racconta chi siete" },
      };
    case "about":
      return { id, type, variant: "columns", hidden: false, text: { it: "Racconta la storia dell'attività." } };
    case "menu":
      return {
        id,
        type,
        variant: "list",
        hidden: false,
        categories: [
          {
            id: "piatti",
            name: { it: "Piatti" },
            items: [{ id: "piatto", name: { it: "Primo piatto" }, price: 10, allergens: [], tags: [] }],
          },
        ],
      };
    case "products":
      return {
        id,
        type,
        variant: "grid",
        hidden: false,
        categories: [
          {
            id: "prodotti",
            name: { it: "Prodotti" },
            products: [{ id: "prodotto", name: { it: "Primo prodotto" }, price: 20 }],
          },
        ],
      };
    case "services":
      return {
        id,
        type,
        variant: "list",
        hidden: false,
        categories: [
          {
            id: "servizi",
            name: { it: "Servizi" },
            services: [
              { id: "servizio", name: { it: "Primo servizio" }, price: 30, priceFrom: false, durationMinutes: 30 },
            ],
          },
        ],
      };
    case "gallery":
      return { id, type, variant: "grid", hidden: false, images: [] };
    case "info":
      return { id, type, variant: "split", hidden: false };
    case "text":
      return { id, type, variant: "plain", hidden: false, text: { it: "Scrivi qui il tuo testo." } };
    case "quote":
      return {
        id,
        type,
        variant: "large",
        hidden: false,
        text: { it: "Una recensione di un cliente soddisfatto." },
        author: "Un cliente",
      };
    case "banner":
      return { id, type, variant: "accent", hidden: false, text: { it: "Un avviso importante" } };
  }
}

export function duplicateBlock(block: Block, existing: { id: string }[]): Block {
  return { ...structuredClone(block), id: newBlockId(block.type, existing) };
}

/** Fresh copy of a starter for the configurator. */
export function starterFor(sector: Sector): SiteContent {
  return structuredClone(SECTOR_STARTERS[sector]);
}
