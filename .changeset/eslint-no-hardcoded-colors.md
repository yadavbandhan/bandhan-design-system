---
'@yadavbandhan/design-system': minor
---

Add an ESLint plugin, `@yadavbandhan/design-system/eslint-plugin`, with the rule `no-hardcoded-colors`. It reports colors written by hand (`#3656e2`, `rgb()`, `hsl()`, `oklch()`) in React style props, style objects and `css`/`styled` templates, and asks for a token such as `var(--color-accent)`. Turn it on with `designSystem.configs.recommended` in `eslint.config.js`.
