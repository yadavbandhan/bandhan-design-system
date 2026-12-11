/**
 * Reads the token CSS files as text, so tests and the Storybook Foundations
 * pages see exactly the same values and contrast checks.
 * Not part of the npm package.
 */
import primitivesCss from './primitives.css?raw';
import lightCss from './theme-light.css?raw';
import darkCss from './theme-dark.css?raw';
import { contrastRatio, parseOklch, type Oklch } from './contrast';

/** Reads every `--name: value;` declaration from a CSS file (later ones win). */
export function readDeclarations(css: string): Map<string, string> {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const declarations = new Map<string, string>();
  for (const match of withoutComments.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    declarations.set(match[1], match[2].trim().replace(/\s+/g, ' '));
  }
  return declarations;
}

export const primitives = readDeclarations(primitivesCss);

export const themes = {
  light: readDeclarations(lightCss),
  dark: readDeclarations(darkCss),
};

export type ThemeName = keyof typeof themes;

export const themeNames = Object.keys(themes) as ThemeName[];

/** Follows var(--x) references to the final value, e.g. 'color-text' -> 'oklch(0.17 0.009 260)'. */
export function resolveValue(theme: ThemeName, token: string): string | undefined {
  let value = themes[theme].get(token) ?? primitives.get(token);
  for (let depth = 0; value?.startsWith('var(') && depth < 10; depth++) {
    const ref = /^var\(--([\w-]+)\)$/.exec(value)?.[1];
    value = ref ? (themes[theme].get(ref) ?? primitives.get(ref)) : undefined;
  }
  return value;
}

/** The token a semantic token points to, e.g. 'color-accent' -> 'accent-600' (light). */
export function aliasOf(theme: ThemeName, token: string): string | undefined {
  const value = themes[theme].get(token);
  return value ? /^var\(--([\w-]+)\)$/.exec(value)?.[1] : undefined;
}

/** Resolves a token to an oklch color, or throws if it is not one. */
export function resolveColor(theme: ThemeName, token: string): Oklch {
  const value = resolveValue(theme, token);
  const color = value ? parseOklch(value) : null;
  if (!color) throw new Error(`Token --${token} in ${theme} theme is not an oklch color: ${value}`);
  return color;
}

// WCAG 2.2: 4.5:1 for text (1.4.3), 3:1 for UI parts like borders and focus rings (1.4.11).
export const TEXT = 4.5;
export const UI = 3;

export type ContrastPair = [foreground: string, background: string, minimum: number];

const textSurfaces = ['surface', 'surface-raised', 'surface-sunken', 'surface-overlay', 'surface-hover'];

/** Every foreground/background pair the components use, with the minimum ratio it must meet. */
export const contrastPairs: ContrastPair[] = [
  ...textSurfaces.flatMap((bg): ContrastPair[] => [
    ['color-text', `color-${bg}`, TEXT],
    ['color-text-muted', `color-${bg}`, TEXT],
    ['color-text-accent', `color-${bg}`, TEXT],
  ]),
  ['color-text-placeholder', 'color-surface', TEXT],
  ['color-text-placeholder', 'color-surface-raised', TEXT],
  ['color-text-accent', 'color-accent-subtle', TEXT],
  ['color-text', 'color-accent-subtle', TEXT],
  // Solid neutral Badge: the text color used as a background.
  ['color-text-inverse', 'color-text', TEXT],

  ['color-text-on-accent', 'color-accent', TEXT],
  ['color-text-on-accent', 'color-accent-hover', TEXT],
  ['color-text-on-accent', 'color-accent-active', TEXT],

  ['color-border-strong', 'color-surface', UI],
  ['color-border-strong', 'color-surface-raised', UI],
  ['color-focus-ring', 'color-surface', UI],
  ['color-focus-ring', 'color-surface-raised', UI],
  ['color-focus-ring', 'color-surface-sunken', UI],
  ['color-accent', 'color-surface', UI],

  ...['success', 'warning', 'error'].flatMap((status): ContrastPair[] => [
    [`color-${status}-text`, `color-${status}-subtle`, TEXT],
    [`color-${status}-text`, 'color-surface', TEXT],
    [`color-${status}-text`, 'color-surface-raised', TEXT],
    [`color-${status}-on-solid`, `color-${status}-solid`, TEXT],
  ]),
  // Solid status colors used as icons or indicators on a surface.
  // Warning is excluded on purpose: yellow is too light; warning icons use --color-warning-text.
  ['color-success-solid', 'color-surface', UI],
  ['color-error-solid', 'color-surface', UI],
];

/** Contrast ratio of a pair in a theme. */
export function pairRatio(theme: ThemeName, [foreground, background]: ContrastPair): number {
  return contrastRatio(resolveColor(theme, foreground), resolveColor(theme, background));
}
