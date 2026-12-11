import { isInSrgbGamut, parseOklch } from './contrast';
import {
  contrastPairs,
  pairRatio,
  primitives,
  themeNames,
  themes,
  type ThemeName,
} from './token-data';

describe.each(themeNames)('%s theme', (theme: ThemeName) => {
  it.each(contrastPairs)('--%s on --%s meets %s:1', (foreground, background, minimum) => {
    const ratio = pairRatio(theme, [foreground, background, minimum]);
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
