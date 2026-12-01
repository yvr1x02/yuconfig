import "server-only";
import { randomUUID } from "node:crypto";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

// Raster formats only: SVG can carry scripts, so uploads never accept it.
const SIGNATURES: { type: string; ext: string; test: (b: Uint8Array) => boolean }[] = [
  { type: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: "image/png", ext: "png", test: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  {
    type: "image/webp",
    ext: "webp",
    test: (b) => String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP",
  },
  { type: "image/avif", ext: "avif", test: (b) => String.fromCharCode(...b.slice(4, 12)) === "ftypavif" },
];

export class UploadError extends Error {}

/** Detect the image type from its bytes, not from the name or the browser's claim. */
export function detectImage(bytes: Uint8Array) {
  return SIGNATURES.find((s) => s.test(bytes));
}

/**
 * Stores an image and returns its public URL. Uses Vercel Blob when
 * BLOB_READ_WRITE_TOKEN is set; in development it falls back to public/uploads.
 */
export async function storeImage(siteId: string, file: File): Promise<string> {
  if (file.size === 0) throw new UploadError("Il file è vuoto");
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("L'immagine supera i 4 MB");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectImage(bytes);
  if (!kind) throw new UploadError("Formato non supportato: usa JPG, PNG, WebP o AVIF");

  const name = `sites/${siteId}/${randomUUID()}.${kind.ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(name, Buffer.from(bytes), { access: "public", contentType: kind.type });
    return blob.url;
  }

  if (process.env.NODE_ENV === "production") {
    throw new UploadError("Caricamento foto non configurato (manca BLOB_READ_WRITE_TOKEN)");
  }
  const { mkdir, writeFile } = await import("node:fs/promises");
  const { dirname, join } = await import("node:path");
  const target = join(process.cwd(), "public", "uploads", name);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, bytes);
  return `/uploads/${name}`;
}
