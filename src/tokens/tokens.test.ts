import primitivesCss from './primitives.css?raw';
import lightCss from './theme-light.css?raw';
import darkCss from './theme-dark.css?raw';
import { contrastRatio, isInSrgbGamut, parseOklch, type Oklch } from './contrast';

/** Reads every `--name: value;` declaration from a CSS file (later ones win). */
function readDeclarations(css: string): Map<string, string> {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const declarations = new Map<string, string>();
  for (const match of withoutComments.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    declarations.set(match[1], match[2].trim());
  }
  return declarations;
}

const primitives = readDeclarations(primitivesCss);
const themes = {
  light: readDeclarations(lightCss),
  dark: readDeclarations(darkCss),
};
type ThemeName = keyof typeof themes;

/** Follows var(--x) references until it reaches an oklch() color. */
function resolveColor(theme: ThemeName, token: string): Oklch {
  let value = themes[theme].get(token) ?? primitives.get(token);
  for (let depth = 0; value?.startsWith('var(') && depth < 10; depth++) {
    const ref = /^var\(--([\w-]+)\)$/.exec(value)?.[1];
    value = ref ? (themes[theme].get(ref) ?? primitives.get(ref)) : undefined;
  }
  const color = value ? parseOklch(value) : null;
  if (!color) throw new Error(`Token --${token} in ${theme} theme is not an oklch color: ${value}`);
  return color;
}

// WCAG 2.2: 4.5:1 for text (1.4.3), 3:1 for UI parts like borders and focus rings (1.4.11).
const TEXT = 4.5;
const UI = 3;

const textSurfaces = ['surface', 'surface-raised', 'surface-sunken', 'surface-overlay', 'surface-hover'];

const pairs: Array<[foreground: string, background: string, minimum: number]> = [
  ...textSurfaces.flatMap((bg): Array<[string, string, number]> => [
    ['color-text', `color-${bg}`, TEXT],
    ['color-text-muted', `color-${bg}`, TEXT],
    ['color-text-accent', `color-${bg}`, TEXT],
  ]),
  ['color-text-placeholder', 'color-surface', TEXT],
  ['color-text-placeholder', 'color-surface-raised', TEXT],
  ['color-text-accent', 'color-accent-subtle', TEXT],
  ['color-text', 'color-accent-subtle', TEXT],

  ['color-text-on-accent', 'color-accent', TEXT],
  ['color-text-on-accent', 'color-accent-hover', TEXT],
  ['color-text-on-accent', 'color-accent-active', TEXT],

  ['color-border-strong', 'color-surface', UI],
  ['color-border-strong', 'color-surface-raised', UI],
  ['color-focus-ring', 'color-surface', UI],
  ['color-focus-ring', 'color-surface-raised', UI],
  ['color-focus-ring', 'color-surface-sunken', UI],
  ['color-accent', 'color-surface', UI],

  ...['success', 'warning', 'error'].flatMap((status): Array<[string, string, number]> => [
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

describe.each(Object.keys(themes) as ThemeName[])('%s theme', (theme) => {
  it.each(pairs)('--%s on --%s meets %s:1', (foreground, background, minimum) => {
    const ratio = contrastRatio(resolveColor(theme, foreground), resolveColor(theme, background));
    expect(ratio, `${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(minimum);
  });

  it('overrides exactly the same color and shadow variables as the light theme', () => {
    expect([...themes[theme].keys()].sort()).toEqual([...themes.light.keys()].sort());
  });

  it('only uses colors that fit in the sRGB gamut', () => {
    for (const [name, value] of themes[theme]) {
      const color = parseOklch(value);
      if (color) expect(isInSrgbGamut(color), `--${name}`).toBe(true);
    }
  });
});

describe('primitives', () => {
  it('only uses colors that fit in the sRGB gamut', () => {
    for (const [name, value] of primitives) {
      const color = parseOklch(value);
      if (color) expect(isInSrgbGamut(color), `--${name}`).toBe(true);
    }
  });

  it('neutral and accent scales get darker at every step', () => {
    for (const scale of ['neutral', 'accent']) {
      const steps = [...primitives.entries()]
        .filter(([name]) => name.startsWith(`${scale}-`))
        .map(([, value]) => parseOklch(value)!.l);
      const sorted = [...steps].sort((a, b) => b - a);
      expect(steps).toEqual(sorted);
      expect(new Set(steps).size).toBe(steps.length);
    }
  });

  it('spacing values are multiples of 2px (0.125rem)', () => {
    for (const [name, value] of primitives) {
      if (!name.startsWith('space-') || value === '0') continue;
      const rem = Number(value.replace('rem', ''));
      expect(Number.isInteger(rem / 0.125), `--${name}`).toBe(true);
    }
  });

  it('every line height is a multiple of 4px (0.25rem)', () => {
    for (const [name, value] of primitives) {
      if (!name.startsWith('line-height-')) continue;
      const rem = Number(value.replace('rem', ''));
      expect(Number.isInteger(rem / 0.25), `--${name}`).toBe(true);
    }
  });
});
