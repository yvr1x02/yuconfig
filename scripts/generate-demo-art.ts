/**
 * Generates the abstract placeholder artwork used by the demo sites.
 * Demo businesses are invented, so they get illustrations instead of photos.
 * Run with: pnpm demo:art
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Palette = [bg: string, a: string, b: string, c: string, ink: string];

const palettes: Record<string, Palette> = {
  mulino: ["#EAD9BF", "#B5482B", "#7A2E1C", "#E9A33B", "#2B1D14"],
  lume: ["#1B1613", "#D4A24C", "#6B2D2A", "#3A2C24", "#F1E8DA"],
  ottobre: ["#EFEDE6", "#1F3A8A", "#C9B79C", "#8FA3C7", "#111111"],
  granaio: ["#EEF1E4", "#2F7D4F", "#D9A441", "#A0522D", "#1E2A1E"],
  ciocca: ["#FCF1EA", "#B4473A", "#E8B4A0", "#F2D0C0", "#3A1F1A"],
  rondini: ["#252920", "#C9B458", "#6B7A3A", "#3A3F31", "#ECEBDD"],
  legnovivo: ["#1A2025", "#6FB7C9", "#8A6A4A", "#2C353C", "#E8EDF1"],
};

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function art(name: string, palette: Palette, seed: number, w = 1200, h = 900) {
  const r = rng(seed);
  const [bg, a, b, c, ink] = palette;
  const hills = Array.from({ length: 3 }, (_, i) => {
    const y = h * (0.45 + i * 0.15);
    const pts = Array.from({ length: 7 }, (_, k) => `${(k * w) / 6},${y - r() * h * 0.18}`);
    const color = [c, b, a][i];
    return `<path d="M0,${h} L${pts.join(" L")} L${w},${h} Z" fill="${color}" opacity="${0.75 + i * 0.1}"/>`;
  }).join("");
  const sun = `<circle cx="${w * (0.2 + r() * 0.6)}" cy="${h * (0.22 + r() * 0.12)}" r="${h * (0.1 + r() * 0.08)}" fill="${c}"/>`;
  const marks = Array.from({ length: 5 }, () => {
    const x = r() * w;
    const y = h * (0.15 + r() * 0.25);
    return `<path d="M${x},${y} q12,-10 24,0 q12,-10 24,0" stroke="${ink}" stroke-width="3" fill="none" opacity=".35"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${name}">
<filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .12 0"/></filter>
<rect width="100%" height="100%" fill="${bg}"/>${sun}${marks}${hills}
<rect width="100%" height="100%" filter="url(#g)"/>
</svg>
`;
}

const files: [string, keyof typeof palettes][] = [
  ["mulino-hero", "mulino"],
  ["mulino-pasta", "mulino"],
  ["mulino-tavola", "mulino"],
  ["mulino-vino", "mulino"],
  ["lume-hero", "lume"],
  ["lume-calici", "lume"],
  ["lume-piatti", "lume"],
  ["ottobre-hero", "ottobre"],
  ["ottobre-vetrina", "ottobre"],
  ["ottobre-banco", "ottobre"],
  ["ottobre-quaderno", "ottobre"],
  ["ottobre-stampa", "ottobre"],
  ["ottobre-tazza", "ottobre"],
  ["ottobre-piatto", "ottobre"],
  ["granaio-hero", "granaio"],
  ["granaio-forno", "granaio"],
  ["granaio-pagnotta", "granaio"],
  ["granaio-schiacciata", "granaio"],
  ["granaio-cantucci", "granaio"],
  ["ciocca-hero", "ciocca"],
  ["rondini-hero", "rondini"],
  ["rondini-glicine", "rondini"],
  ["rondini-fienile", "rondini"],
  ["legnovivo-hero", "legnovivo"],
  ["legnovivo-tavolo", "legnovivo"],
  ["legnovivo-libreria", "legnovivo"],
  ["legnovivo-sedia", "legnovivo"],
];

const out = join(process.cwd(), "public", "demo");
mkdirSync(out, { recursive: true });
files.forEach(([file, key], i) => writeFileSync(join(out, `${file}.svg`), art(file, palettes[key], 7 + i * 101)));
console.log(`Generated ${files.length} images in public/demo`);
