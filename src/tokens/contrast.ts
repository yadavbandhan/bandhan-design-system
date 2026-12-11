/**
 * Small color utilities for checking design tokens.
 * Supports the `oklch(L C H)` / `oklch(L C H / A)` form used in the token files.
 */

export interface Oklch {
  l: number;
  c: number;
  h: number;
  alpha: number;
}

type Rgb = [number, number, number];

const OKLCH_PATTERN =
  /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+)\s*)?\)$/i;

/** Parses `oklch(0.52 0.215 268)` or `oklch(0.13 0.008 260 / 0.5)`. */
export function parseOklch(value: string): Oklch | null {
  const match = OKLCH_PATTERN.exec(value.trim());
  if (!match) return null;
  return {
    l: Number(match[1]),
    c: Number(match[2]),
    h: Number(match[3]),
    alpha: match[4] === undefined ? 1 : Number(match[4]),
  };
}

/** OKLCH -> linear sRGB (Björn Ottosson's OKLab matrices). */
export function oklchToLinearSrgb({ l, c, h }: Oklch): Rgb {
  const hue = (h * Math.PI) / 180;
  const a = c * Math.cos(hue);
  const b = c * Math.sin(hue);

  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** True when the color can be shown on a standard (sRGB) screen without clipping. */
export function isInSrgbGamut(color: Oklch, tolerance = 0.0005): boolean {
  return oklchToLinearSrgb(color).every((v) => v >= -tolerance && v <= 1 + tolerance);
}

/** WCAG 2 relative luminance. */
export function relativeLuminance(color: Oklch): number {
  const [r, g, b] = oklchToLinearSrgb(color).map(clamp01);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio between two opaque colors, from 1 to 21. */
export function contrastRatio(a: Oklch, b: Oklch): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Converts to a #rrggbb hex string, for display in docs. */
export function toHex(color: Oklch): string {
  return (
    '#' +
    oklchToLinearSrgb(color)
      .map((v) => {
        const linear = clamp01(v);
        const srgb = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
        return Math.round(srgb * 255)
          .toString(16)
          .padStart(2, '0');
      })
      .join('')
  );
}
