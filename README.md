# Bandhan Design System

[![npm](https://img.shields.io/npm/v/@yadavbandhan/design-system)](https://www.npmjs.com/package/@yadavbandhan/design-system)
[![Version](https://img.shields.io/github/package-json/v/yadavbandhan/bandhan-design-system?label=version)](CHANGELOG.md)
[![Latest release](https://img.shields.io/github/v/release/yadavbandhan/bandhan-design-system?label=release)](https://github.com/yadavbandhan/bandhan-design-system/releases)
[![License: MIT](https://img.shields.io/github/license/yadavbandhan/bandhan-design-system)](LICENSE)
[![Checks](https://github.com/yadavbandhan/bandhan-design-system/actions/workflows/storybook.yml/badge.svg)](https://github.com/yadavbandhan/bandhan-design-system/actions/workflows/storybook.yml)

**[Storybook: live docs and examples](https://yadavbandhan.github.io/bandhan-design-system/)** · **[With and without: the same screen built both ways](https://yadavbandhan.github.io/bandhan-design-system/demo/)**

A small, accessible design system built from scratch with React, TypeScript and CSS custom properties.

It is a portfolio project that shows the full lifecycle of a design system: design tokens, accessible components, tests, documentation in Storybook, versioning with a changelog, and guidance for using it correctly (including for AI assistants).

> **Status:** stable. Version 1 is complete: tokens, seven components, Storybook docs, a data table pattern, usage guidelines, an ESLint rule, an AI assistant skill and a comparison page. Changes follow semantic versioning (see [Versioning](#versioning)).

## What's inside

| Area | What it covers |
|---|---|
| **Tokens** | Color (neutral, accent, semantic), type, spacing, radius and shadows as CSS custom properties, with a dark theme |
| **Components** | Button, Input, Badge, Card, Table, Dialog, Toast. Typed props, keyboard support, visible focus and correct ARIA |
| **Patterns** | A dense data table with sorting, filtering, and loading, empty and error states |
| **Docs** | Storybook with foundations pages, a when-to-use / when-not-to-use page per component, and guidelines for choosing components, tokens, writing and accessibility |
| **Guardrails** | An ESLint rule against hard-coded colors, and a skill file that teaches AI assistants to use the system |

## Tech stack

- [Vite](https://vite.dev/), [React](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/)
- [Storybook](https://storybook.js.org/) for documentation, with the accessibility addon
- [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) for tests
- [ESLint](https://eslint.org/) with TypeScript, React Hooks and accessibility (jsx-a11y) rules
- [Changesets](https://github.com/changesets/changesets) for versioning and the changelog
- GitHub Actions and GitHub Pages for hosting Storybook and the comparison page

## Install

```bash
npm install @yadavbandhan/design-system
```

Load the styles once, at the root of your app:

```js
import '@yadavbandhan/design-system/styles.css';
```

Use the components (React 19):

```tsx
import { Button, Input } from '@yadavbandhan/design-system';

<Input label="Email" type="email" required />
<Button onClick={save}>Save changes</Button>
```

And use the tokens in your own CSS:

```css
.card {
  background: var(--color-surface-raised);
  color: var(--color-text);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-1);
}
```

For dark mode, add `data-theme="dark"` to `<html>`, or to any element to make just that part dark. Every token is explained in [TOKENS.md](TOKENS.md).

### Catch hard-coded colors

The package includes an ESLint rule that flags colors written by hand (`#3656e2`, `rgb(…)`, `hsl(…)`…) in React styles and `css`/`styled` templates, so apps stay on the tokens and dark mode keeps working:

```js
// eslint.config.js
import designSystem from '@yadavbandhan/design-system/eslint-plugin';

export default [
  // …your other config
  designSystem.configs.recommended,
];
```

## Using with AI assistants

The package ships a skill, `skill/SKILL.md`, written for AI coding assistants. It covers setup, which component to use when, every component's props, the token rules, writing and accessibility rules, and the mistakes to avoid. It always matches the installed version: a test fails if a component is added without documenting it there.

Point your assistant at it once per project.

**Claude Code**: copy it into the project's skills folder:

```bash
mkdir -p .claude/skills/bandhan-design-system
cp node_modules/@yadavbandhan/design-system/skill/SKILL.md .claude/skills/bandhan-design-system/
```

**Any assistant that reads `AGENTS.md` or `CLAUDE.md`**: add this line:

```md
This app uses @yadavbandhan/design-system for all UI. Before writing UI code, read and follow
node_modules/@yadavbandhan/design-system/skill/SKILL.md.
```

The skill guides; the guardrails enforce. Required props (Input `label`, Table `caption`, Dialog `title`) fail the type check when missing, and the ESLint rule above catches hard-coded colors, whoever wrote the code. More in [Using with AI assistants](https://yadavbandhan.github.io/bandhan-design-system/?path=/docs/guidelines-using-with-ai-assistants--docs).

## Browser support

The latest two versions of Chrome, Edge, Firefox and Safari, on desktop and mobile. The oldest versions that work fully are **Chrome and Edge 111, Firefox 121 and Safari 16.2**, which added the CSS features the system uses: `oklch()` colors, `color-mix()` and `:has()`. In Firefox 113 to 120 everything works except that the page behind an open Dialog can still scroll.

React 19 is required.

## Working on this repo

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
git clone https://github.com/yadavbandhan/bandhan-design-system.git
cd bandhan-design-system
npm install
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the local playground at http://localhost:5173 |
| `npm run storybook` | Starts Storybook at http://localhost:6006 |
| `npm run build-storybook` | Builds the static Storybook site into `storybook-static/` |
| `npm run dev:demo` | Starts the with-and-without comparison page locally |
| `npm run build:demo` | Builds the comparison page into `storybook-static/demo/` (run after `build-storybook`) |
| `npm test` | Runs all tests once |
| `npm run test:package` | Packs the package, installs it in a new project and checks every entry point works there (run `npm run build` first) |
| `npm run test:watch` | Runs tests and re-runs them when files change |
| `npm run lint` | Checks code with ESLint |
| `npm run typecheck` | Checks types with TypeScript |
| `npm run build` | Type-checks and builds the npm package into `dist/` |
| `npm run changeset` | Records a change for the next release |

## Project structure

```
.changeset/        Pending changes for the next release
.storybook/        Storybook configuration
demo/              Comparison page entry, and the hand-built "without" page
src/
  tokens/          Design tokens as CSS custom properties
  components/      Components, each with its tests, stories and docs
  patterns/        Complete screens built from the components (data table)
  demo/            The "with" side of the comparison page
  docs/            Storybook pages: introduction, foundations and guidelines
  test/            Test setup
eslint-plugin/     ESLint rule against hard-coded colors, shipped in the package
skill/             Skill file that teaches AI assistants to use the system
```

## Versioning

This project follows [Semantic Versioning](https://semver.org/):

- **Patch** (`1.0.1`): bug fixes that don't change how anything is used
- **Minor** (`1.1.0`): new tokens, components or props that don't break existing use
- **Major** (`2.0.0`): changes that break existing use, such as renaming a token or removing a prop

**What counts as the public API**, and so only changes in a major version:

- Everything exported from `@yadavbandhan/design-system`: components, their props, `useToast` and the exported types
- The semantic token names (`--color-*`, `--space-*`, `--font-*`, `--line-height-*`, `--radius-*`, `--shadow-*`, `--size-control-*`, `--duration-*`, `--ease-*`, `--border-width`, `--focus-ring-*`)
- The `data-theme` attribute values, `light` and `dark`
- The entry points `styles.css` and `eslint-plugin`, the rule name `no-hardcoded-colors`, and the `skill/SKILL.md` path

**Not** part of the public API: the `bds-*` CSS class names and the HTML inside components, and the primitive color scales (`--neutral-*`, `--accent-*`). These can change in any release, so don't target them in your own CSS. Token *values* can also be adjusted in a minor release, for example to improve contrast.

Every change is recorded with Changesets, collected into [CHANGELOG.md](CHANGELOG.md), tagged in git and published as a [GitHub Release](https://github.com/yadavbandhan/bandhan-design-system/releases). Publishing the GitHub Release also publishes the package to [npm](https://www.npmjs.com/package/@yadavbandhan/design-system) through a GitHub Action. See [.changeset/README.md](.changeset/README.md) for the release steps.

## Notes on tooling versions

- **TypeScript 6.0** is used instead of 7 because `typescript-eslint` does not support TypeScript 7 yet.
- **eslint-plugin-jsx-a11y-x** is used instead of `eslint-plugin-jsx-a11y` because it is the ESLint community's maintained fork that supports ESLint 10.

## License

[MIT](LICENSE) © 2026 Bandhan Yadav
