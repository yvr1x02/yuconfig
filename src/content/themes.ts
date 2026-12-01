import type { CSSProperties } from "react";
import type { ThemeId } from "./schema";

export type Theme = {
  id: ThemeId;
  label: string;
  description: string;
  hero: "split" | "full" | "editorial";
  colors: {
    bg: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    accentInk: string;
    line: string;
  };
  fonts: { display: string; body: string };
  radius: string;
};

export const THEME_LIST: Theme[] = [
  {
    id: "trattoria",
    label: "Trattoria",
    description: "Crema e terracotta, serif morbido. Calda e di famiglia.",
    hero: "split",
    colors: {
      bg: "#F6EFE3",
      surface: "#FFF9F0",
      ink: "#2B1D14",
      muted: "#6B5646",
      accent: "#A63F24",
      accentInk: "#FFF9F0",
      line: "#E2D3BC",
    },
    fonts: { display: '"Fraunces Variable", Georgia, serif', body: '"Inter Variable", system-ui, sans-serif' },
    radius: "18px",
  },
  {
    id: "notte",
    label: "Notte",
    description: "Scuro con accenti oro. Per enoteche, cocktail bar e cene tardi.",
    hero: "full",
    colors: {
      bg: "#14110F",
      surface: "#1E1916",
      ink: "#F1E8DA",
      muted: "#B5A797",
      accent: "#D4A24C",
      accentInk: "#14110F",
      line: "#3A302A",
    },
    fonts: { display: '"DM Serif Display", Georgia, serif', body: '"Inter Variable", system-ui, sans-serif' },
    radius: "4px",
  },
  {
    id: "mercato",
    label: "Mercato",
    description: "Verde e bianco, forme rotonde. Fresco, per forni e alimentari.",
    hero: "split",
    colors: {
      bg: "#F4F6EE",
      surface: "#FFFFFF",
      ink: "#1E2A1E",
      muted: "#4F5D4F",
      accent: "#2A7047",
      accentInk: "#FFFFFF",
      line: "#DCE3D2",
    },
    fonts: {
      display: '"Bricolage Grotesque Variable", system-ui, sans-serif',
      body: '"Bricolage Grotesque Variable", system-ui, sans-serif',
    },
    radius: "24px",
  },
  {
    id: "atelier",
    label: "Atelier",
    description: "Bianco carta e blu inchiostro, impaginato da rivista. Per botteghe e design.",
    hero: "editorial",
    colors: {
      bg: "#FAFAF7",
      surface: "#FFFFFF",
      ink: "#111111",
      muted: "#5C5C57",
      accent: "#1F3A8A",
      accentInk: "#FFFFFF",
      line: "#E6E4DC",
    },
    fonts: { display: '"Instrument Serif", Georgia, serif', body: '"Inter Variable", system-ui, sans-serif' },
    radius: "0px",
  },
];

export const THEMES_BY_ID = Object.fromEntries(THEME_LIST.map((t) => [t.id, t])) as Record<ThemeId, Theme>;

/** CSS custom properties consumed by the `site-*` Tailwind tokens. */
export function themeStyle(id: ThemeId): CSSProperties {
  const theme = THEMES_BY_ID[id];
  return {
    "--site-bg": theme.colors.bg,
    "--site-surface": theme.colors.surface,
    "--site-ink": theme.colors.ink,
    "--site-muted": theme.colors.muted,
    "--site-accent": theme.colors.accent,
    "--site-accent-ink": theme.colors.accentInk,
    "--site-line": theme.colors.line,
    "--site-font-display": theme.fonts.display,
    "--site-font-body": theme.fonts.body,
    "--site-radius": theme.radius,
    colorScheme: id === "notte" ? "dark" : "light",
  } as CSSProperties;
}
