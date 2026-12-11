---
name: bandhan-design-system
description: How to build UI with @yadavbandhan/design-system (React components and CSS design tokens). Use whenever writing or changing UI code, styles, colors, forms, tables, dialogs or notifications in an app that depends on @yadavbandhan/design-system.
---

# Bandhan Design System

This app uses `@yadavbandhan/design-system` for its UI. Follow these rules for every UI change: use the components, style only with design tokens, keep everything accessible.

Full docs, with live examples: https://yadavbandhan.github.io/bandhan-design-system/

## Setup (once per app)

```tsx
// At the app root, before other styles:
import '@yadavbandhan/design-system/styles.css';
```

- Requires React 19.
- Dark mode: set `data-theme="dark"` on `<html>` (or any element, for just that part). Don't write separate dark styles.
- Wrap the app in `<ToastProvider>` if it uses toasts.

## Components

Import everything from the package root: `import { Button, Input } from '@yadavbandhan/design-system';`

### Button
Actions on this page. For navigation, use a link (`<a href>`) instead.
- `variant`: `primary` (default; one per area) | `secondary` | `ghost` | `danger` (destructive only)
- `size`: `sm` | `md` (default) | `lg`; `fullWidth`
- `loading`: shows a spinner, blocks clicks, stays focusable. Use it instead of `disabled` while saving.
- `iconStart`, `iconEnd`: decorative icons next to the text.
- Icon-only buttons need `aria-label`.
- Toggle buttons (filters, on/off): `aria-pressed={on}` with `variant="secondary"` or `"ghost"`.
- Defaults to `type="button"`; set `type="submit"` for form submit buttons.

```tsx
<Button onClick={save} loading={saving}>Save changes</Button>
<Button variant="danger" onClick={openConfirm}>Delete project</Button>
```

### Input
Single-line text fields.
- `label` is **required**. `hideLabel` hides it visually only when the purpose is obvious (for example a search field next to a search button). Never use a placeholder as the label.
- `hint`: help text under the field. `error`: message shown in place of the hint; sets `aria-invalid`.
- `size`: `sm` | `md` (default) | `lg`. All native input props work (`type`, `name`, `required`, `autoComplete`…).

```tsx
<Input label="Email" type="email" autoComplete="email" hint="We'll send the invite here." error={errors.email} />
```

### Badge
A short, non-interactive status or label.
- `tone`: `neutral` (default) | `accent` | `success` | `warning` | `error`
- `variant`: `subtle` (default) | `solid`
- The text must state the status ("Overdue"), never color alone. Don't make badges clickable; use a Button.

### Card
Groups related content.
- `heading`, `headingLevel` (`2`–`6`, default `3`; keep heading levels in order on the page), `description`, `actions` (buttons in the header), `footer`.
- `as`: `div` (default) | `section` | `article`. Section and article cards are labelled by their heading.
- `padding`: `sm` | `md` (default) | `lg`. `elevation`: `0` | `1` (default) | `2`.
- Don't nest cards. Don't make a whole card a link; put a link or button inside.

### Table
Rows of data compared across the same columns.
- Required: `caption` (use `hideCaption` to hide it visually), `columns`, `rows`, `getRowKey`.
- Column (`TableColumn<Row>`): `key`, `header`, `cell?: (row) => ReactNode`, `align` (`start` | `center` | `end`; use `end` for numbers), `sortable`, `isRowHeader` (set it on the column that names the row), `width`.
- Sorting is controlled: pass `sort` (`{ key, direction: 'ascending' | 'descending' }`) and `onSortChange`, then sort the rows yourself.
- `emptyMessage`, `loading` (skeleton rows; `loadingRows` default 5, `loadingLabel`), `density` (`comfortable` | `compact`), `stickyHeader`.
- Wide tables scroll inside their own area. Don't use tables for layout. For long lists, add search, filters and pagination (see the Data table pattern in the docs).

```tsx
<Table
  caption="Invoices"
  columns={[
    { key: 'number', header: 'Invoice', isRowHeader: true, sortable: true },
    { key: 'amount', header: 'Amount', align: 'end', cell: (r) => formatMoney(r.amount) },
  ]}
  rows={rows}
  getRowKey={(r) => r.id}
  sort={sort}
  onSortChange={setSort}
/>
```

### Dialog
A modal for a decision or a short task. Built on the native `<dialog>`; handles focus, Escape, and returning focus.
- Required: `open`, `onClose`, `title`.
- `description`, `footer` (the buttons), `size` (`sm` | `md` default | `lg`), `closeOnBackdropClick` (default `true`; set `false` when closing would lose typed input), `initialFocusRef`, `closeLabel`.
- `onClose` fires for Escape, the close button and backdrop clicks: set your `open` state to false there.
- The confirm button repeats the title's verb ("Delete project?" → "Delete project").

```tsx
<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="Delete project?"
  description="This deletes all of its files. You can't undo this."
  footer={<>
    <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
    <Button variant="danger" onClick={remove}>Delete project</Button>
  </>}
/>
```

### ToastProvider and useToast
Short confirmations of something the user did ("Changes saved").
- `ToastProvider` (once, near the root): `duration` (ms, default 5000), `max` (default 3), `label`, `dismissLabel`.
- `const { toast, dismiss } = useToast();` inside the provider. `toast()` returns an id.
- `toast({ title, description?, tone?: 'neutral' | 'success' | 'warning' | 'error', duration?: number | null, action?: { label, onClick } })`.
- Toasts with an `action` stay until dismissed. `duration: null` keeps any toast open.
- Never use toasts for form errors (show them on the Input) or for anything that needs a decision (use a Dialog).

### version
`version` is the installed version string, for example for an About screen.

## Styling: tokens only

Style your own layout with the system's CSS custom properties. Never hard-code colors, and avoid raw pixel values for spacing, radius, font size and shadows.

| Need | Use |
|---|---|
| Text | `--color-text`, `--color-text-muted`, `--color-text-accent`, `--color-text-on-accent` |
| Backgrounds | `--color-surface`, `--color-surface-raised`, `--color-accent-subtle` |
| Borders | `--color-border-subtle`, `--color-border-strong`, with `--border-width` |
| Status | `--color-success-*`, `--color-warning-*`, `--color-error-*` (`-text`, `-subtle`…) |
| Space | `--space-1` … (multiples of 4px: `--space-2` = 8px, `--space-4` = 16px) |
| Type | `--font-size-{xs,sm,md,lg,xl,2xl,3xl}` with the matching `--line-height-*` |
| Shape and depth | `--radius-*`, `--shadow-0` to `--shadow-3` |

- Use **semantic** tokens (`--color-*`), never primitives (`--accent-600`, `--neutral-200`): primitives don't change with the theme.
- Only put text on the background it was designed for (for example `--color-error-text` on `--color-error-subtle`). The tested pairs are listed at Foundations → Colors in the docs.
- The ESLint rule `@yadavbandhan/design-system/no-hardcoded-colors` reports hex, `rgb()`, `hsl()` and similar colors in React styles and `css`/`styled` templates. Fix the code; don't disable the rule.

```css
.page-header {
  display: flex;
  gap: var(--space-3);
  padding-block: var(--space-6);
  border-block-end: var(--border-width) solid var(--color-border-subtle);
  color: var(--color-text);
}
```

## Accessibility (WCAG 2.2 AA)

- Use the components and native elements; never a clickable `<div>` or `<span>`.
- Every Input has a `label`, every Table a `caption`, every Dialog a `title`, every icon-only Button an `aria-label`.
- Don't convey meaning with color alone.
- One `<h1>` per page; headings in order; landmarks (`<header>`, `<nav>`, `<main>`).
- Announce results that change without a page load (search results, filtered counts) with a `role="status"` element.
- Keep focus visible and never lost: after removing something the user was on, move focus somewhere sensible.

## Writing

- Sentence case everywhere. Plain words, active voice.
- Buttons are verbs: "Save changes", "Send invite", not "OK" or "Submit".
- Errors say what happened and how to fix it: "Enter an email address like name@example.com."
- Empty states explain what will appear and how to start.

## Don't

- Don't hard-code colors or write separate dark-mode CSS.
- Don't override component styles with `!important` or by targeting `.bds-*` class names: they are internal and may change.
- Don't recreate a component that already exists (buttons, inputs, dialogs, toasts, tables).
- Don't add `onClick` to a Badge, Card or table row.
- Don't use `disabled` while an action is running; use `loading`.
- Don't put form errors in toasts.

## Before you finish

- [ ] UI uses the components above, imported from `@yadavbandhan/design-system`.
- [ ] All new CSS uses tokens; ESLint passes with the design system rule.
- [ ] Required props are present: Input `label`, Table `caption`, Dialog `title`.
- [ ] Works with the keyboard alone; focus is visible.
- [ ] Looks right with `data-theme="dark"`.
- [ ] Loading, empty and error states are handled.
