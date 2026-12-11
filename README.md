# Bandhan Design System

[![npm](https://img.shields.io/npm/v/@yadavbandhan/design-system)](https://www.npmjs.com/package/@yadavbandhan/design-system)
[![Version](https://img.shields.io/github/package-json/v/yadavbandhan/bandhan-design-system?label=version)](CHANGELOG.md)
[![Latest release](https://img.shields.io/github/v/release/yadavbandhan/bandhan-design-system?label=release)](https://github.com/yadavbandhan/bandhan-design-system/releases)
[![License: MIT](https://img.shields.io/github/license/yadavbandhan/bandhan-design-system)](LICENSE)
[![Checks](https://github.com/yadavbandhan/bandhan-design-system/actions/workflows/storybook.yml/badge.svg)](https://github.com/yadavbandhan/bandhan-design-system/actions/workflows/storybook.yml)

**[Storybook: live docs and examples](https://yadavbandhan.github.io/bandhan-design-system/)**

A small, accessible design system built from scratch with React, TypeScript and CSS custom properties.

It is a portfolio project that shows the full lifecycle of a design system: design tokens, accessible components, tests, documentation in Storybook, versioning with a changelog, and guidance for using it correctly (including for AI assistants).

> **Status:** in progress. Tokens, seven components and the Storybook docs are done; the data table pattern and usage guidance are next.

## What's inside

| Area | What it covers |
|---|---|
| **Tokens** | Color (neutral, accent, semantic), type, spacing, radius and shadows as CSS custom properties, with a dark theme |
| **Components** | Button, Input, Badge, Card, Table, Dialog, Toast. Typed props, keyboard support, visible focus and correct ARIA |
| **Patterns** | A dense data table with sorting, filtering, and loading, empty and error states |
| **Docs** | Storybook with foundations pages and a when-to-use / when-not-to-use page per component |
| **Guidance** | Usage rules for people, and a skill file that teaches AI assistants to use the system |

## Tech stack

- [Vite](https://vite.dev/), [React](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/)
- [Storybook](https://storybook.js.org/) for documentation, with the accessibility addon
- [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) for tests
- [ESLint](https://eslint.org/) with TypeScript, React Hooks and accessibility (jsx-a11y) rules
- [Changesets](https://github.com/changesets/changesets) for versioning and the changelog
- GitHub Actions and GitHub Pages for hosting Storybook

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
| `npm test` | Runs all tests once |
| `npm run test:watch` | Runs tests and re-runs them when files change |
| `npm run lint` | Checks code with ESLint |
| `npm run typecheck` | Checks types with TypeScript |
| `npm run build` | Type-checks and builds the npm package into `dist/` |
| `npm run changeset` | Records a change for the next release |

## Project structure

```
.changeset/        Pending changes for the next release
.storybook/        Storybook configuration
src/
  tokens/          Design tokens as CSS custom properties
  components/      Components, each with its tests, stories and docs
  docs/            Storybook pages: introduction and foundations
  test/            Test setup
skill/             Skill file that teaches AI assistants to use the system
artifact-source/   Self-contained HTML version of the system
```

## Versioning

This project follows [Semantic Versioning](https://semver.org/):

- **Patch** (`0.1.1`): bug fixes that don't change how anything is used
- **Minor** (`0.2.0`): new tokens or components that don't break existing use
- **Major** (`1.0.0`): changes that break existing use, such as renaming a token

Every change is recorded with Changesets, collected into [CHANGELOG.md](CHANGELOG.md), tagged in git and published as a [GitHub Release](https://github.com/yadavbandhan/bandhan-design-system/releases). Publishing the GitHub Release also publishes the package to [npm](https://www.npmjs.com/package/@yadavbandhan/design-system) through a GitHub Action. See [.changeset/README.md](.changeset/README.md) for the release steps.

## Notes on tooling versions

- **TypeScript 6.0** is used instead of 7 because `typescript-eslint` does not support TypeScript 7 yet.
- **eslint-plugin-jsx-a11y-x** is used instead of `eslint-plugin-jsx-a11y` because it is the ESLint community's maintained fork that supports ESLint 10.

## License

[MIT](LICENSE) © 2026 Bandhan Yadav
