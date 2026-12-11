# @yadavbandhan/design-system

## 1.0.0

### Major Changes

- First stable release. Nothing changes in how the design system is used: upgrading from 0.4.0 needs no code changes. From now on, the public API follows semantic versioning, and breaking changes only happen in a major version. The public API is everything exported from the package (components, props, `useToast` and types), the semantic token names, the `data-theme` values, the `styles.css` and `eslint-plugin` entry points, and the `skill/SKILL.md` path. The `bds-*` class names and primitive color scales are internal. See "Versioning" in the README for the full list, and "Browser support" for supported browsers.

## 0.4.0

### Minor Changes

- 069abc9: Ship an AI assistant skill in the package, at `skill/SKILL.md`. It explains how to use the components and tokens, and how to keep apps accessible. Point Claude Code or any assistant that reads `AGENTS.md` at it so generated UI follows the design system.
- c674aa8: Add an ESLint plugin, `@yadavbandhan/design-system/eslint-plugin`, with the rule `no-hardcoded-colors`. It reports colors written by hand (`#3656e2`, `rgb()`, `hsl()`, `oklch()`) in React style props, style objects and `css`/`styled` templates, and asks for a token such as `var(--color-accent)`. Turn it on with `designSystem.configs.recommended` in `eslint.config.js`.

## 0.3.0

### Minor Changes

- 61d0227: `Button`: secondary and ghost buttons with `aria-pressed="true"` now show a selected style, so they work as toggle buttons, for example in a row of filters.
- c93789e: `Table`: add a `loading` state. It shows placeholder rows (`loadingRows`, default 5) that pulse gently, hides existing rows, marks the table `aria-busy` and tells screen readers it is loading (`loadingLabel`).

## 0.2.0

### Minor Changes

- 7d8d159: Add `Badge`: a short status label in neutral, accent, success, warning and error tones, each in subtle and solid styles.
- ae03740: Add `Button`: primary, secondary, ghost and danger variants in three sizes, with optional icons, full width and a loading state that keeps keyboard focus.
- 7837bd5: Add `Card`: a surface for grouping content, with an optional heading, description, header actions and footer, three paddings and three elevations. Section and article cards are named by their heading.
- f116ef4: Add `Dialog`: a modal built on the native `<dialog>` element. It traps focus, closes on Escape, the close button or a backdrop click, returns focus to where it was, locks page scroll and lets you choose the first focused element.
- 563a369: Add `Input`: a text field with a required visible label, hint text and an error message, linked to the input for screen readers, in three sizes.
- 2b239ae: Add `Table`: a data table built from column definitions, with a required caption, row headers, end-aligned numbers, an empty message, compact density, a sticky header and controlled sorting announced with `aria-sort`. It scrolls sideways on small screens and can be scrolled with the keyboard.
- f2bcad2: Add `ToastProvider` and `useToast()` for short notifications. Toasts are announced politely through a live region that is always on the page, close by themselves (pausing on hover and focus), stay open when they have an action, and can be dismissed by button or by id.

## 0.1.0

### Minor Changes

- 62bc72c: Add design tokens: neutral and accent color scales, semantic colors (text, surface, border, accent, success, warning, error), type, spacing, radius and shadow levels 0–3, with a dark theme. All text and UI color pairs are tested for WCAG 2.2 AA contrast in both themes.
