# Design tokens

This document explains **why** each token has the value it does. For the values themselves, see the files in [`src/tokens/`](src/tokens/).

## How the tokens are organized

Tokens come in two layers:

```
Primitives  (raw values)          Semantic tokens  (purpose)              Components
--neutral-950  ───────────────▶   --color-text           ───────────▶     Button, Card, ...
--accent-600   ───────────────▶   --color-accent
--space-4, --radius-md, ...   ─────────────────────────────────────▶     (used directly)
```

| File | What it holds |
|---|---|
| [`primitives.css`](src/tokens/primitives.css) | Color scales, type, spacing, radius and supporting tokens |
| [`theme-light.css`](src/tokens/theme-light.css) | Semantic colors and shadows for the light theme (the default) |
| [`theme-dark.css`](src/tokens/theme-dark.css) | The **same** semantic variables, with dark values |
| [`index.css`](src/tokens/index.css) | Imports all three, in the right order |

**The rule:** components use **semantic** color tokens (`--color-text`, `--color-border`), never primitives (`--neutral-950`). Semantic names describe a purpose, so the dark theme can give every purpose a new value in one place, and components never need to know which theme is active.

Type, spacing, radius and supporting tokens don't change between themes, so components use those directly.

## How the values are checked

[`src/tokens/tokens.test.ts`](src/tokens/tokens.test.ts) reads the CSS files and fails the build if:

- any important text/background pair drops below **WCAG 2.2 AA** contrast (4.5:1 for text, 3:1 for borders, focus rings and icons), in **both** themes
- the dark theme stops overriding exactly the same variables as the light theme
- any color falls outside the **sRGB gamut**, meaning a normal screen can't show it exactly
- a color scale stops getting darker at every step
- a spacing value or line height breaks its grid

So the numbers below are enforced by the tests, not just written down.

---

## Color

### Why OKLCH

Colors are written as `oklch(lightness chroma hue)` instead of hex:

- **Lightness is perceptual.** Two colors with the same `L` look equally light to people, whatever their hue. In hex or HSL, a yellow and a blue with the same "lightness" look very different. This makes it predictable to pick a step that hits a contrast target.
- **Each number does one job.** Lightness, colorfulness (chroma) and hue can be changed separately. A scale is just one hue with a lightness ladder.
- **It works in browsers today** and is part of CSS Color Level 4.

Each value has its hex equivalent in a comment for tools that need hex.

### Neutral scale

A cool gray (hue 260) with very little color (chroma 0.002–0.018). Pure gray looks lifeless next to a blue-violet accent; a faint cool tint ties the neutrals to the accent without looking blue.

The scale has **13 steps, from `0` (white) to `1000` (near black)**. The steps are **not evenly spaced**. Each one exists for a reason:

| Step | Hex | Used for | Why this value |
|---|---|---|---|
| `0` | `#ffffff` | Light surface | Pure white page |
| `50` | `#f9fafb` | Sunken surface (table header) | Just visible against white |
| `100` | `#f2f3f6` | Hover, disabled surfaces | One clear step darker than `50` |
| `200` | `#e3e6eb` | Subtle borders, pressed surfaces | Dividers that are visible but quiet |
| `300` | `#cfd3d9` | Default borders | Card outlines |
| `400` | `#8d939c` | **Input borders** | **3.11:1 on white.** The darkest that's still light; WCAG requires 3:1 for an input's boundary |
| `500` | `#6d737e` | Placeholder text | **4.75:1 on white.** The lightest text that meets 4.5:1 |
| `600` | `#555b65` | Muted text | **6.82:1 on white.** Clearly secondary, still easy to read |
| `700` | `#3e444d` | Dark-theme active surface | |
| `800` | `#25292f` | Dark-theme hover, subtle borders | Tuned so muted text on a hovered dark row is **4.69:1** (it was 4.38:1 before; the test caught it) |
| `900` | `#191c21` | Dark-theme raised surface | |
| `950` | `#0d1013` | Light text, dark-theme page | **19.1:1 on white.** Softer than pure black, which can feel harsh |
| `1000` | `#06070a` | Dark-theme sunken surface; text on light accent | Darkest step |

The large jump between `300` and `400` is deliberate. Steps `0`–`300` are for **backgrounds and borders**, and steps `400` and up are for **text and controls**. Shades between the two groups fail as text and look too heavy as backgrounds, so they're left out.

### Accent scale

Blue-violet (hue 268), **11 steps from `50` to `950`**.

- **Why this hue:** it's far from the status hues (green 150, amber 75, red 25), so a primary button is never mistaken for a success or error message. Blue is also what people expect for links and interactive elements.
- **The anchor step is `600`:** white text on it is **5.86:1**, so it's the primary button color in light mode. `700` and `800` are the hover and pressed states and only get more readable (7.72:1 and 10.04:1).
- **Chroma peaks in the middle (`500`–`600`) and drops at both ends.** Very light or very dark blues with high chroma fall outside the sRGB gamut, and screens would clip them unpredictably. The light steps were reduced until every value fit.

### Semantic colors

Each semantic token points at a primitive. Contrast is measured against the token it actually appears on.

#### Text

| Token | Light | Dark | Notes |
|---|---|---|---|
| `--color-text` | `neutral-950` | `neutral-50` | 19.1:1 / 18.3:1 |
| `--color-text-muted` | `neutral-600` | `neutral-400` | 6.82:1 / 6.15:1 |
| `--color-text-placeholder` | `neutral-500` | `neutral-400` | Placeholder is real text, so it must meet 4.5:1 too |
| `--color-text-disabled` | `neutral-400` | `neutral-600` | WCAG exempts disabled controls. It is meant to look inactive |
| `--color-text-accent` | `accent-600` | `accent-300` | Links. 5.86:1 / 10.16:1 |
| `--color-text-on-accent` | `neutral-0` | `neutral-1000` | Flips to dark text in dark mode (see below) |
| `--color-text-inverse` | `neutral-0` | `neutral-950` | Text on an inverted surface |

#### Surfaces

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--color-surface` | `neutral-0` | `neutral-950` | Page background |
| `--color-surface-raised` | `neutral-0` | `neutral-900` | Cards |
| `--color-surface-sunken` | `neutral-50` | `neutral-1000` | Table headers, wells |
| `--color-surface-overlay` | `neutral-0` | `neutral-900` | Dialogs, toasts |
| `--color-surface-hover` | `neutral-100` | `neutral-800` | Hovered rows and buttons |
| `--color-surface-active` | `neutral-200` | `neutral-700` | Pressed state |
| `--color-surface-disabled` | `neutral-100` | `neutral-800` | Disabled inputs |
| `--color-backdrop` | black at 50% | black at 70% | Behind dialogs |

#### Borders

| Token | Light | Dark | Notes |
|---|---|---|---|
| `--color-border-subtle` | `neutral-200` | `neutral-800` | Table row dividers. Decorative, so no contrast minimum |
| `--color-border` | `neutral-300` | `neutral-700` | Card outlines. Decorative |
| `--color-border-strong` | `neutral-400` | `neutral-500` | **Input borders: 3:1 minimum** (3.11:1 / 4.03:1) |
| `--color-focus-ring` | `accent-600` | `accent-400` | 5.86:1 / 7.03:1, well above the 3:1 minimum |

#### Accent

| Token | Light | Dark |
|---|---|---|
| `--color-accent` | `accent-600` | `accent-400` |
| `--color-accent-hover` | `accent-700` | `accent-300` |
| `--color-accent-active` | `accent-800` | `accent-200` |
| `--color-accent-subtle` | `accent-50` | `accent-950` |
| `--color-accent-subtle-hover` | `accent-100` | `accent-900` |

In light mode, hover and press make the accent **darker**. In dark mode they make it **lighter**. Either way the button moves *away* from the page background, so the change is easy to notice.

#### Status: success, warning, error

Each status has the same five tokens:

| Token | Used for |
|---|---|
| `--color-{status}-text` | Text and icons on a surface or on the subtle background |
| `--color-{status}-subtle` | Soft background (badges, inline messages) |
| `--color-{status}-border` | Border around a subtle background |
| `--color-{status}-solid` | Strong background (solid badges, toast accent bar) |
| `--color-{status}-on-solid` | Text on the solid background |

**Why these aren't full scales:** each theme needs exactly five values per status. Eleven-step scales for green, amber and red would add 33 primitives that nothing uses. The values are written directly in each theme file instead. If a fourth or fifth use appears, they'll be promoted to scales.

**Warning is different on purpose.** Yellow is naturally very light: the amber solid is only **1.91:1** on white. So:
- `--color-warning-on-solid` is **dark** text (10.55:1), while success and error use white text.
- Warning **icons** on a surface use `--color-warning-text` (7.87:1), not the solid color.

The test has a comment explaining why amber is left out of the solid-as-icon check.

### Dark theme

The dark theme overrides **the same variables** and nothing else. Set `data-theme="dark"` on `<html>`, or on any element to make just that part dark. `data-theme="light"` does the reverse inside a dark page.

Design choices:

1. **Higher means lighter.** Shadows are hard to see on dark backgrounds, so elevation is shown by lightness: page `950` → card `900` → hover `800`.
2. **The accent becomes light with dark text.** White text on a mid-blue fails contrast in dark mode, and a dark blue disappears against the page. `accent-400` with near-black text gives 7.40:1 and stands out.
3. **Status colors flip** to light text on dark subtle backgrounds, and every solid uses dark text.
4. **Shadows get much stronger** (30–60% opacity versus 6–18%) so they still show on dark surfaces.
5. **`color-scheme` is set**, so native parts like scrollbars and date pickers match the theme.

There's no automatic switch based on the operating system setting. The app chooses by setting `data-theme`, so the user stays in control and no styles are duplicated. Storybook gets a toggle in Step 4.

---

## Typography

### Font family

The **system font stack** (`system-ui`, then Segoe UI, Roboto and so on):

- **No download**, so no layout shift while a web font loads.
- **No external request**, which Step 7 needs: a single HTML file with no outside requests.
- It feels native on every operating system and covers every language the OS supports.

A monospace stack is included for code and tabular numbers.

### Size scale

| Token | Size | Line height | Used for |
|---|---|---|---|
| `--font-size-xs` | 12px | 16px | Badges, captions, helper text |
| `--font-size-sm` | 14px | 20px | Table cells, small buttons, labels |
| `--font-size-md` | **16px** | 24px | **Body text**, inputs |
| `--font-size-lg` | 20px | 28px | Card titles |
| `--font-size-xl` | 24px | 32px | Dialog titles, section headings |
| `--font-size-2xl` | 32px | 40px | Page headings |
| `--font-size-3xl` | 40px | 48px | Display headings |

Two rules make the scale:

- **Below body text, 2px steps** (12, 14, 16). Dense interfaces like tables need sizes that are close together, and a ratio would jump straight from 16 to about 13px.
- **Above body text, roughly ×1.25 per step** (16 → 20 → 24 → 32 → 40), rounded to multiples of 4. This "major third" ratio gives clear hierarchy without huge jumps. The 24 → 32 step is the biggest because that's where section headings become page headings.

**Body is 16px** because it's the browser default and what people set their zoom against. The default input size also uses 16px, because iOS Safari zooms in when an input with smaller text is focused.

Sizes use `rem`, so they scale when someone changes their browser font size.

### Line heights

Each size has its own line height, and **every line height is a multiple of 4px**. Text then lines up with the 4px spacing grid, so a label next to an icon or a row of mixed sizes sits on the same rhythm.

Body text gets the most room (1.5×), because long paragraphs need space between lines to be easy to follow. Headings get tighter as they grow (1.2× at 40px), because big text looks loose with that much space. Small UI text (12–14px) sits between the two (1.33–1.43×), since it's usually a single line, like a label or a table cell.

### Weights

There are only four: **regular 400** (body), **medium 500** (buttons, labels, table headers), **semibold 600** (headings) and **bold 700** (rare emphasis). Fewer weights mean a clearer hierarchy and fewer arbitrary choices. Medium separates UI text from body text without looking heavy.

---

## Spacing

A **4px base**, and **the token's number is the multiple of 4px**: `--space-4` is 16px and `--space-6` is 24px. You can work out the pixel value from the name.

| Token | px | Typical use |
|---|---|---|
| `--space-0-5` | 2 | Tiny gaps inside a badge |
| `--space-1` | 4 | Icon to text |
| `--space-2` | 8 | Between related items |
| `--space-3` | 12 | Button side padding (small) |
| `--space-4` | 16 | Default padding, gap between form fields |
| `--space-5` | 20 | |
| `--space-6` | 24 | Card padding, dialog padding |
| `--space-8` | 32 | Between sections inside a page |
| `--space-10` | 40 | |
| `--space-12` | 48 | Between major page sections |
| `--space-16` | 64 | Page margins on large screens |

Why this shape:

- **4px** divides evenly into the common screen densities (1×, 1.5×, 2×, 3×), so edges stay sharp. It's also fine enough for dense UI, where an 8px grid would be too coarse.
- **Steps get further apart as they grow** (…6, 8, 10, 12, 16). At small sizes a 4px difference is obvious; at large sizes it isn't, so the in-between values (7, 9, 11, 14) would just add choices without adding variety.
- **`0-5` (2px)** exists only for fine-tuning inside small components. It's the one exception to the 4px grid.

---

## Radius

| Token | px | Used for |
|---|---|---|
| `--radius-none` | 0 | Tables, edges that touch other edges |
| `--radius-sm` | 4 | Small inner parts |
| `--radius-md` | 6 | Buttons, inputs |
| `--radius-lg` | 8 | Cards, toasts |
| `--radius-xl` | 12 | Dialogs |
| `--radius-full` | 9999 | Pills and badges |

**Bigger elements get bigger corners.** A 6px corner looks right on a 40px button, but the same 6px on a 500px dialog looks almost square. When elements are nested, the outer radius is larger than the inner one, so the curves look parallel (a 12px dialog around 6px buttons).

The scale stops at 12px. Anything larger starts to look soft and playful, which doesn't fit a dense, data-heavy UI.

---

## Shadows (elevation 0 to 3)

| Token | Used for |
|---|---|
| `--shadow-0` | Flat. Elements on the page surface |
| `--shadow-1` | Slightly raised: cards, buttons |
| `--shadow-2` | Floating near content: toasts, menus |
| `--shadow-3` | Above everything: dialogs |

- **Four levels only.** Each level means something specific: the higher it is, the more it covers. More levels would blur that meaning.
- **Each shadow has two layers:** a small, tight one that defines the edge and a larger, soft one that gives depth. That's how real objects cast shadows, and it looks more natural than one blurry shadow.
- **Negative spread** (`-2px`, `-4px`) keeps the soft layer from sticking out at the sides, so the shadow falls mostly *below* the element.
- **The shadow color is the darkest neutral**, not pure black, so it matches the cool gray palette.
- **In dark mode the opacity goes up sharply** (see Dark theme above), and lightness does most of the work of showing elevation.

---

## Supporting tokens

These weren't in the original brief, but the components need them. Defining them as tokens keeps components from hard-coding values.

| Token | Value | Why |
|---|---|---|
| `--size-control-sm/md/lg` | 32 / 40 / 48px | Buttons and inputs share heights, so they line up in a row. 40px is the default. All sizes beat WCAG 2.2's 24px minimum target size |
| `--border-width` | 1px | One border width everywhere |
| `--focus-ring-width` | 2px | Thick enough to see, thin enough not to cover nearby content |
| `--focus-ring-offset` | 2px | A gap between element and ring, so the ring stays visible on any background color |
| `--z-overlay`, `--z-toast` | 1000, 1100 | Toasts sit above dialogs, so a message from a dialog action stays visible |
| `--duration-fast/normal` | 120 / 200ms | Fast enough to feel instant, slow enough to see what changed |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Starts fast and settles gently, so the UI feels responsive |

**Reduced motion:** if the user has asked their OS to reduce motion, both durations become `0ms`. Every animation built on these tokens turns off without any component code.

---

## Changing a token

Tokens are part of the public API, so changes follow [semantic versioning](https://semver.org/):

| Change | Version bump |
|---|---|
| Fix a value (for example, raise a contrast ratio) | **Patch** |
| Add a new token | **Minor** |
| Rename or remove a token, or change its meaning | **Major** |

Record every change with `npm run changeset`. See [.changeset/README.md](.changeset/README.md).
