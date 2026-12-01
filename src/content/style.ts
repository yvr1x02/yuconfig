import type { CSSProperties } from "react";
import { ensureContrast, readableOn } from "./color";
import type { FontPairId, PaletteId, SiteStyle } from "./schema";

export type Palette = {
  id: PaletteId;
  label: string;
  dark: boolean;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  line: string;
};

export const PALETTE_LIST: Palette[] = [
  {
    id: "terracotta",
    label: "Terracotta",
    dark: false,
    bg: "#F6EFE3",
    surface: "#FFF9F0",
    ink: "#2B1D14",
    muted: "#6B5646",
    accent: "#A63F24",
    line: "#E2D3BC",
  },
  {
    id: "notte",
    label: "Notte",
    dark: true,
    bg: "#14110F",
    surface: "#1E1916",
    ink: "#F1E8DA",
    muted: "#B5A797",
    accent: "#D4A24C",
    line: "#3A302A",
  },
  {
    id: "salvia",
    label: "Salvia",
    dark: false,
    bg: "#F4F6EE",
    surface: "#FFFFFF",
    ink: "#1E2A1E",
    muted: "#4F5D4F",
    accent: "#2A7047",
    line: "#DCE3D2",
  },
  {
    id: "inchiostro",
    label: "Inchiostro",
    dark: false,
    bg: "#FAFAF7",
    surface: "#FFFFFF",
    ink: "#111111",
    muted: "#5C5C57",
    accent: "#1F3A8A",
    line: "#E6E4DC",
  },
  {
    id: "pesca",
    label: "Pesca",
    dark: false,
    bg: "#FCF1EA",
    surface: "#FFFFFF",
    ink: "#3A1F1A",
    muted: "#7A5A52",
    accent: "#B4473A",
    line: "#F0DACE",
  },
  {
    id: "oliva",
    label: "Oliva",
    dark: true,
    bg: "#1C1F17",
    surface: "#252920",
    ink: "#ECEBDD",
    muted: "#AEB09C",
    accent: "#C9B458",
    line: "#3A3F31",
  },
  {
    id: "ardesia",
    label: "Ardesia",
    dark: true,
    bg: "#121619",
    surface: "#1A2025",
    ink: "#E8EDF1",
    muted: "#9AA7B1",
    accent: "#6FB7C9",
    line: "#2C353C",
  },
  {
    id: "lavanda",
    label: "Lavanda",
    dark: false,
    bg: "#F6F4FA",
    surface: "#FFFFFF",
    ink: "#221C33",
    muted: "#615A73",
    accent: "#6A4BB5",
    line: "#E3DEEF",
  },
];

export const PALETTES_BY_ID = Object.fromEntries(PALETTE_LIST.map((p) => [p.id, p])) as Record<PaletteId, Palette>;

export type FontPair = { id: FontPairId; label: string; display: string; body: string; displayWeight: number };

const inter = '"Inter Variable", system-ui, sans-serif';
export const FONT_PAIR_LIST: FontPair[] = [
  {
    id: "classico",
    label: "Classico",
    display: '"Fraunces Variable", Georgia, serif',
    body: inter,
    displayWeight: 500,
  },
  {
    id: "elegante",
    label: "Elegante",
    display: '"Cormorant Garamond Variable", Georgia, serif',
    body: inter,
    displayWeight: 500,
  },
  { id: "notturno", label: "Notturno", display: '"DM Serif Display", Georgia, serif', body: inter, displayWeight: 400 },
  {
    id: "moderno",
    label: "Moderno",
    display: '"Bricolage Grotesque Variable", system-ui, sans-serif',
    body: '"Bricolage Grotesque Variable", system-ui, sans-serif',
    displayWeight: 600,
  },
  {
    id: "editoriale",
    label: "Editoriale",
    display: '"Instrument Serif", Georgia, serif',
    body: inter,
    displayWeight: 400,
  },
  {
    id: "geometrico",
    label: "Geometrico",
    display: '"Space Grotesk Variable", system-ui, sans-serif',
    body: '"DM Sans Variable", system-ui, sans-serif',
    displayWeight: 600,
  },
  {
    id: "teatrale",
    label: "Teatrale",
    display: '"Playfair Display Variable", Georgia, serif',
    body: '"DM Sans Variable", system-ui, sans-serif',
    displayWeight: 600,
  },
  { id: "rustico", label: "Rustico", display: '"Bitter Variable", Georgia, serif', body: inter, displayWeight: 600 },
];

export const FONT_PAIRS_BY_ID = Object.fromEntries(FONT_PAIR_LIST.map((f) => [f.id, f])) as Record<
  FontPairId,
  FontPair
>;

export const SHAPE_LABELS = { square: "Squadrate", soft: "Morbide", round: "Rotonde" } as const;
export const DENSITY_LABELS = { airy: "Ariosa", compact: "Compatta" } as const;

const RADIUS = { square: "0px", soft: "10px", round: "22px" } as const;
const BUTTON_RADIUS = { square: "0px", soft: "10px", round: "999px" } as const;
const SPACE = { airy: "6rem", compact: "3.5rem" } as const;

/** Colours actually used on the page, with the brand accent made readable. */
export function resolveColors(style: Pick<SiteStyle, "palette" | "accent">) {
  const p = PALETTES_BY_ID[style.palette];
  const accent = ensureContrast(style.accent ?? p.accent, p.bg, 4.5);
  return { ...p, accent, accentInk: readableOn(accent, p.dark ? p.bg : "#FFFFFF", p.dark ? p.bg : p.ink) };
}

/** CSS custom properties consumed by the `site-*` Tailwind tokens. */
export function styleVars(style: SiteStyle): CSSProperties {
  const c = resolveColors(style);
  const f = FONT_PAIRS_BY_ID[style.fonts];
  return {
    "--site-bg": c.bg,
    "--site-surface": c.surface,
    "--site-ink": c.ink,
    "--site-muted": c.muted,
    "--site-accent": c.accent,
    "--site-accent-ink": c.accentInk,
    "--site-line": c.line,
    "--site-font-display": f.display,
    "--site-font-body": f.body,
    "--site-display-weight": String(f.displayWeight),
    "--site-radius": RADIUS[style.shape],
    "--site-button-radius": BUTTON_RADIUS[style.shape],
    "--site-space": SPACE[style.density],
    colorScheme: c.dark ? "dark" : "light",
  } as CSSProperties;
}
