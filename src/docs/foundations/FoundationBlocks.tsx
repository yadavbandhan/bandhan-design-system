/**
 * Building blocks for the Storybook Foundations pages. Every value shown is
 * read from the token CSS files (token-data.ts), and swatches are painted
 * with the real CSS variables, so the docs can never drift from the tokens.
 */
import type { ReactNode } from 'react';
import { parseOklch, toHex } from '../../tokens/contrast';
import {
  aliasOf,
  contrastPairs,
  pairRatio,
  primitives,
  resolveValue,
  themeNames,
  TEXT,
  type ThemeName,
} from '../../tokens/token-data';
import './foundations.css';

function hexOf(value: string | undefined): string {
  const color = value ? parseOklch(value) : null;
  if (!color) return value ?? '';
  const hex = toHex(color);
  return color.alpha < 1 ? `${hex} at ${Math.round(color.alpha * 100)}%` : hex;
}

function primitiveSteps(prefix: string): string[] {
  return [...primitives.keys()].filter((name) => new RegExp(`^${prefix}-\\d+$`).test(name));
}

/** One row of swatches for a primitive color scale, e.g. accent-50 to accent-950. */
export function ColorScale({ scale, brandStep }: { scale: 'neutral' | 'accent'; brandStep?: number }) {
  return (
    <div data-theme="light" className="fd-scale">
      {primitiveSteps(scale).map((name) => {
        const step = name.split('-')[1];
        const isBrand = Number(step) === brandStep;
        return (
          <div key={name} className={isBrand ? 'fd-scale__item fd-scale__item--brand' : 'fd-scale__item'}>
            <div className="fd-scale__swatch" style={{ background: `var(--${name})` }} />
            <div className="fd-scale__label">
              <strong>
                {step}
                {isBrand && ' · brand'}
              </strong>
              <code>{hexOf(primitives.get(name))}</code>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Swatch({ theme, token }: { theme: ThemeName; token: string }) {
  const alias = aliasOf(theme, token);
  return (
    <div data-theme={theme} className="fd-swatch">
      <span className="fd-swatch__chip" style={{ background: `var(--${token})` }} />
      <span className="fd-swatch__text">
        <code>{hexOf(resolveValue(theme, token))}</code>
        {alias && <span className="fd-muted">{alias}</span>}
      </span>
    </div>
  );
}

export interface SemanticToken {
  token: string;
  use: ReactNode;
}

/** Semantic color tokens with their value in each theme and what they are for. */
export function SemanticColors({ tokens }: { tokens: SemanticToken[] }) {
  return (
    <div data-theme="light" className="fd-table-wrap">
      <table className="fd-table">
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Light</th>
            <th scope="col">Dark</th>
            <th scope="col">Use for</th>
          </tr>
        </thead>
        <tbody>
          {tokens.map(({ token, use }) => (
            <tr key={token}>
              <th scope="row">
                <code>--{token}</code>
              </th>
              {themeNames.map((theme) => (
                <td key={theme}>
                  <Swatch theme={theme} token={token} />
                </td>
              ))}
              <td>{use}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Every pair the tests check, with its live ratio in both themes. */
export function ContrastTable() {
  return (
    <div data-theme="light" className="fd-table-wrap">
      <table className="fd-table">
        <thead>
          <tr>
            <th scope="col">Foreground on background</th>
            <th scope="col" className="fd-num">
              Needs
            </th>
            {themeNames.map((theme) => (
              <th key={theme} scope="col" className="fd-num">
                {theme === 'light' ? 'Light' : 'Dark'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {contrastPairs.map((pair) => {
            const [foreground, background, minimum] = pair;
            return (
              <tr key={`${foreground}/${background}`}>
                <th scope="row">
                  <code>--{foreground}</code> on <code>--{background}</code>
                </th>
                <td className="fd-num">
                  {minimum}:1 {minimum === TEXT ? 'text' : 'UI'}
                </td>
                {themeNames.map((theme) => {
                  const ratio = pairRatio(theme, pair);
                  return (
                    <td key={theme} className="fd-num">
                      <span
                        data-theme={theme}
                        className="fd-sample"
                        style={{ color: `var(--${foreground})`, background: `var(--${background})` }}
                        aria-hidden="true"
                      >
                        Aa
                      </span>{' '}
                      {ratio.toFixed(2)}:1 {ratio >= minimum ? 'pass' : 'FAIL'}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const sizes = ['3xl', '2xl', 'xl', 'lg', 'md', 'sm', 'xs'];

function px(value: string | undefined): string {
  if (!value) return '';
  return value.endsWith('rem') ? `${Number.parseFloat(value) * 16}px` : value;
}

/** Each font size with its paired line height, set in the real tokens. */
export function TypeScale() {
  return (
    <div data-theme="light" className="fd-stack">
      {sizes.map((size) => (
        <div key={size} className="fd-type">
          <div className="fd-type__meta">
            <code>--font-size-{size}</code>
            <span className="fd-muted">
              {px(primitives.get(`font-size-${size}`))} / {px(primitives.get(`line-height-${size}`))}
            </span>
          </div>
          <p
            className="fd-type__sample"
            style={{ fontSize: `var(--font-size-${size})`, lineHeight: `var(--line-height-${size})` }}
          >
            Accessible components, built from tokens
          </p>
        </div>
      ))}
    </div>
  );
}

export function FontWeights() {
  const weights = ['regular', 'medium', 'semibold', 'bold'];
  return (
    <div data-theme="light" className="fd-row">
      {weights.map((weight) => (
        <div key={weight} className="fd-weight">
          <span style={{ fontWeight: `var(--font-weight-${weight})` }}>Aa</span>
          <code>--font-weight-{weight}</code>
          <span className="fd-muted">{primitives.get(`font-weight-${weight}`)}</span>
        </div>
      ))}
    </div>
  );
}

export function SpacingScale() {
  const steps = [...primitives.keys()].filter((name) => name.startsWith('space-') && name !== 'space-0');
  return (
    <div data-theme="light" className="fd-stack fd-stack--tight">
      {steps.map((name) => (
        <div key={name} className="fd-space">
          <code>--{name}</code>
          <span className="fd-muted fd-num">{px(primitives.get(name))}</span>
          <span className="fd-space__bar" style={{ width: `var(--${name})` }} />
        </div>
      ))}
    </div>
  );
}

export function RadiusScale() {
  const uses: Record<string, string> = {
    none: 'Tables, full-bleed areas',
    sm: 'Small inner parts',
    md: 'Buttons, inputs',
    lg: 'Cards, toasts',
    xl: 'Dialogs',
    full: 'Badges, pills',
  };
  return (
    <div data-theme="light" className="fd-grid">
      {Object.entries(uses).map(([name, use]) => (
        <div key={name} className="fd-radius">
          <div className="fd-radius__box" style={{ borderRadius: `var(--radius-${name})` }} />
          <code>--radius-{name}</code>
          <span className="fd-muted">
            {name === 'full' ? 'pill' : px(primitives.get(`radius-${name}`))} · {use}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Shadow levels 0-3, shown on both themes because dark mode uses stronger shadows. */
export function ShadowScale() {
  const uses = ['Flat, uses a border', 'Cards', 'Raised: menus, toasts', 'Highest: dialogs'];
  return (
    <div data-theme="light" className="fd-stack">
      {themeNames.map((theme) => (
        <div key={theme} data-theme={theme} className="fd-shadow-band">
          {uses.map((use, level) => (
            <div key={level} className="fd-shadow" style={{ boxShadow: `var(--shadow-${level})` }}>
              <code>--shadow-{level}</code>
              <span className="fd-muted">{use}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Smaller tokens components share: borders, focus, control sizes, layers and motion. */
export function SupportingTokens() {
  const rows: Array<[string, string]> = [
    ['border-width', 'Every border'],
    ['focus-ring-width', 'Keyboard focus outline'],
    ['focus-ring-offset', 'Gap between a control and its focus ring'],
    ['size-control-sm', 'Small Button and Input height'],
    ['size-control-md', 'Default Button and Input height'],
    ['size-control-lg', 'Large Button and Input height'],
    ['z-overlay', 'Overlays such as menus'],
    ['z-toast', 'Toasts, above everything else'],
    ['duration-fast', 'Hover and press feedback (0 with reduced motion)'],
    ['duration-normal', 'Dialogs and toasts appearing (0 with reduced motion)'],
    ['ease-standard', 'Easing curve for all motion'],
  ];
  return (
    <div data-theme="light" className="fd-table-wrap">
      <table className="fd-table">
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Value</th>
            <th scope="col">Use for</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, use]) => (
            <tr key={name}>
              <th scope="row">
                <code>--{name}</code>
              </th>
              <td>
                <code>{px(primitives.get(name))}</code>
              </td>
              <td>{use}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
