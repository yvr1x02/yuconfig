import type { Block, SiteContent } from "./schema";

/**
 * Site owners edit content, not design. Structure (which blocks, their order,
 * variants, visibility) and style always come from the stored site; the owner's
 * copy only contributes text, prices, photos, hours and contacts.
 */
export function applyOwnerEdits(current: SiteContent, incoming: SiteContent): SiteContent {
  const byId = new Map(incoming.blocks.map((b) => [b.id, b]));
  const blocks = current.blocks.map((stored): Block => {
    const edited = byId.get(stored.id);
    if (!edited || edited.type !== stored.type) return stored;
    return { ...edited, id: stored.id, type: stored.type, variant: stored.variant, hidden: stored.hidden } as Block;
  });
  return { ...incoming, sector: current.sector, style: current.style, blocks };
}
