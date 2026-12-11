import { useEffect, useState } from 'react';
import { Button, ToastProvider, version } from '@yadavbandhan/design-system';
import { WithScreen } from './WithScreen';

const REPO_URL = 'https://github.com/yadavbandhan/bandhan-design-system';
const STORYBOOK_URL = '../';
const NPM_URL = 'https://www.npmjs.com/package/@yadavbandhan/design-system';

const withoutProblems = [
  'The fields have no labels. The placeholder disappears as soon as you type, and some screen readers never read it.',
  '“Send invite”, “×” and the dialog buttons are styled <div>s. Tab skips them, so keyboard users can’t use them.',
  'Errors are only a red border: nothing says what’s wrong, and color-blind users may not see it.',
  'Status is a colored dot with no words.',
  'The confirmation box doesn’t move focus into itself, and Escape doesn’t close it.',
  'The “Invite sent” message vanishes after two seconds and isn’t announced.',
  'Light gray text on white has a contrast of 2.3:1; WCAG asks for at least 4.5:1.',
  'Every color is typed by hand, so dark mode only half works: the heading disappears and the cards stay white.',
];

const withFeatures = [
  'Every field has a visible label; hints and errors are linked to it.',
  'Real buttons, so everything works with Tab, Enter, Space and Escape.',
  'Errors say how to fix the problem, with an icon, and focus moves to the first one.',
  'Status is written in words, with color as a bonus.',
  'The dialog moves focus in, keeps it there, closes on Escape, and focus goes somewhere sensible after deleting.',
  'Toasts are announced by screen readers, pause on hover, and “Undo” stays until you use or close it.',
  'Every text and background pair passes WCAG AA contrast, checked by tests, in both themes.',
  'Built only with design tokens: dark mode is one attribute and needs no extra CSS.',
];

/**
 * The comparison page: the same billing screen built without a design system
 * (demo/without.html, in a frame) and with it.
 */
export function DemoApp() {
  // ?theme=dark opens the page in dark mode, so it can be linked to directly.
  const [dark, setDark] = useState(
    () => new URLSearchParams(window.location.search).get('theme') === 'dark',
  );
  const theme = dark ? 'dark' : 'light';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <ToastProvider>
      <header className="demo-header">
        <div className="demo-header__text">
          <p className="demo-eyebrow">Bandhan Design System v{version}</p>
          <h1 className="demo-title">The same screen, with and without a design system</h1>
          <p className="demo-intro">
            Both sides show the same billing screen. The left one is built the quick way, with
            hand-written HTML and CSS. The right one uses the design system. Try both: press{' '}
            <kbd>Tab</kbd> to move through them, send the form empty, delete an invoice, and turn on
            dark mode.
          </p>
        </div>
        <div className="demo-toolbar">
          <Button variant="secondary" aria-pressed={dark} onClick={() => setDark(!dark)}>
            Dark mode
          </Button>
          <a className="demo-link" href={STORYBOOK_URL}>
            Documentation
          </a>
          <a className="demo-link" href={REPO_URL}>
            Source code
          </a>
        </div>
      </header>

      <main className="demo-compare">
        <section className="demo-side" aria-labelledby="without-heading">
          <h2 id="without-heading" className="demo-side__heading">
            Without a design system
          </h2>
          <div className="demo-frame">
            <iframe
              key={theme}
              className="demo-frame__iframe"
              src={`without.html?theme=${theme}`}
              title="Billing screen built without a design system"
            />
          </div>
          <h3 className="demo-list__heading">What goes wrong</h3>
          <ul className="demo-list demo-list--problems">
            {withoutProblems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="demo-side" aria-labelledby="with-heading">
          <h2 id="with-heading" className="demo-side__heading">
            With Bandhan Design System
          </h2>
          <div className="demo-frame">
            <WithScreen />
          </div>
          <h3 className="demo-list__heading">What you get for free</h3>
          <ul className="demo-list demo-list--features">
            {withFeatures.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="demo-footer">
        <p>
          Built from scratch by Bandhan Yadav. Install it with{' '}
          <code>npm install @yadavbandhan/design-system</code> (<a href={NPM_URL}>npm</a>).
        </p>
      </footer>
    </ToastProvider>
  );
}
