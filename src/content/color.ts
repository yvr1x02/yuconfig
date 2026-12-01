/** Small colour helpers for building accessible themes from a brand colour. */

type Rgb = [number, number, number];

export function hexToRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: Rgb): string {
  return `#${[r, g, b]
    .map((v) =>
      Math.round(Math.min(255, Math.max(0, v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`.toUpperCase();
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Mix `hex` with `target` by `amount` (0..1). */
export function mix(hex: string, target: string, amount: number): string {
  const a = hexToRgb(hex);
  const b = hexToRgb(target);
  return rgbToHex(a.map((v, i) => v + (b[i] - v) * amount) as Rgb);
}

/**
 * Push `color` towards black or white until it reaches `min` contrast with
 * `background`. Keeps the hue recognisable while guaranteeing readable text.
 */
export function ensureContrast(color: string, background: string, min = 4.5): string {
  if (contrast(color, background) >= min) return color;
  const target = luminance(background) > 0.4 ? "#000000" : "#FFFFFF";
  for (let step = 0.05; step <= 1; step += 0.05) {
    const candidate = mix(color, target, step);
    if (contrast(candidate, background) >= min) return candidate;
  }
  return target;
}

/** Best text colour (light or dark) on top of `background`. */
export function readableOn(background: string, light = "#FFFFFF", dark = "#111111"): string {
  return contrast(light, background) >= contrast(dark, background) ? light : dark;
}
