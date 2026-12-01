"use client";

import { createContext, useContext, useRef, useState, useTransition } from "react";
import { uploadImage } from "@/app/(platform)/admin/actions";
import { buttonClass } from "@/components/ui/form";
import type { SiteImage } from "@/content/schema";

/** Where uploads go: an existing site, or the platform admin's drafts (siteId null). */
export type UploadTarget = { siteId: string | null; canUpload: boolean };
export const UploadContext = createContext<UploadTarget>({ siteId: null, canUpload: false });

const LIBRARY = [
  "mulino-hero",
  "mulino-pasta",
  "mulino-tavola",
  "mulino-vino",
  "lume-hero",
  "lume-calici",
  "lume-piatti",
  "ottobre-hero",
  "ottobre-vetrina",
  "ottobre-banco",
  "ottobre-quaderno",
  "ottobre-stampa",
  "ottobre-tazza",
  "ottobre-piatto",
  "granaio-hero",
  "granaio-forno",
  "granaio-pagnotta",
  "granaio-schiacciata",
  "granaio-cantucci",
  "ciocca-hero",
  "rondini-hero",
  "rondini-glicine",
  "rondini-fienile",
  "legnovivo-hero",
  "legnovivo-tavolo",
  "legnovivo-libreria",
  "legnovivo-sedia",
].map((name) => `/demo/${name}.svg`);

const altFromName = (name: string) =>
  name
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .trim() || "Foto";

/**
 * Pick an image: upload a photo (when allowed) or choose one of the demo
 * illustrations. `required` hides the remove button.
 */
export function ImageField({
  label,
  image,
  onChange,
  required = false,
  compact = false,
}: {
  label: string;
  image: SiteImage | undefined;
  onChange: (image: SiteImage | undefined) => void;
  required?: boolean;
  compact?: boolean;
}) {
  const { siteId, canUpload } = useContext(UploadContext);
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [library, setLibrary] = useState(false);
  const [pending, start] = useTransition();

  function upload(file: File) {
    setError(undefined);
    const form = new FormData();
    form.set("file", file);
    start(async () => {
      const result = await uploadImage(siteId, form);
      if (!result.ok) return setError(result.message);
      onChange({ src: result.url, alt: image?.alt ?? { it: altFromName(file.name) } });
    });
  }

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium">{label}</span>
      <div className="flex items-start gap-3">
        <div
          className={`relative shrink-0 overflow-hidden rounded-lg border border-ink/10 bg-paper-deep ${compact ? "size-16" : "aspect-[16/10] w-40"}`}
        >
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element -- editor thumbnail, any origin
            <img src={image.src} alt="" className="size-full object-cover" />
          ) : (
            <span className="grid size-full place-items-center text-xs text-ink-soft">Nessuna</span>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {canUpload && (
            <button
              type="button"
              className={buttonClass.ghost}
              disabled={pending}
              onClick={() => input.current?.click()}
            >
              {pending ? "Caricamento…" : "Carica foto"}
            </button>
          )}
          <button
            type="button"
            className={buttonClass.ghost}
            aria-expanded={library}
            onClick={() => setLibrary((v) => !v)}
          >
            Dalla libreria
          </button>
          {image && !required && (
            <button type="button" className={buttonClass.danger} onClick={() => onChange(undefined)}>
              Togli
            </button>
          )}
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        tabIndex={-1}
        aria-label={`${label}: carica una foto`}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
          e.target.value = "";
        }}
      />
      {library && (
        <ul
          className="grid grid-cols-5 gap-1.5 rounded-lg border border-ink/10 bg-white p-2"
          aria-label="Libreria immagini"
        >
          {LIBRARY.map((src) => (
            <li key={src}>
              <button
                type="button"
                className={`block aspect-square w-full overflow-hidden rounded-md border-2 ${image?.src === src ? "border-enamel" : "border-transparent hover:border-ink/30"}`}
                onClick={() => {
                  onChange({ src, alt: image?.alt ?? { it: altFromName(src.split("/").pop() ?? "") } });
                  setLibrary(false);
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- local illustration */}
                <img src={src} alt={altFromName(src.split("/").pop() ?? "")} className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {!canUpload && !compact && (
        <p className="text-xs text-ink-soft">Nella versione di prova si scelgono le immagini dalla libreria.</p>
      )}
      {error && (
        <p role="alert" className="text-xs text-alert">
          {error}
        </p>
      )}
    </div>
  );
}
