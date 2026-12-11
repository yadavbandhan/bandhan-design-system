import { RuleTester } from 'eslint';
import plugin from '../eslint-plugin/index.js';

// Run ESLint's RuleTester inside Vitest.
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const error = { messageId: 'hardcoded' };

ruleTester.run('no-hardcoded-colors', plugin.rules['no-hardcoded-colors'], {
  valid: [
    // Tokens are the point.
    `<div style={{ color: 'var(--color-text)', background: 'var(--color-surface)' }} />`,
    `<div style={{ borderColor: 'currentColor', outline: 'none' }} />`,
    `const styles = { color: 'inherit', backgroundColor: 'transparent' };`,
    // Non-color style values are fine.
    `<div style={{ width: '100%', padding: 'var(--space-4)' }} />`,
    // A hex-looking string outside any style is not a color.
    `const id = '#add';`,
    `<a href="#main">Skip to content</a>`,
    `const label = 'Order #12345';`,
    // Template literals for other tags are ignored.
    'const q = sql`select * from colors where hex = \'#fff\'`;',
    // Shorthand with a token.
    `const s = { border: '1px solid var(--color-border)' };`,
  ],
  invalid: [
    { code: `<div style={{ color: '#3656e2' }} />`, errors: [error] },
    { code: `<div style={{ background: 'rgb(255, 0, 0)' }} />`, errors: [error] },
    { code: `<div style={{ width: 10, boxShadow: '0 1px 2px rgba(0,0,0,.2)' }} />`, errors: [error] },
    { code: `<div style={{ '--brand': 'oklch(0.52 0.215 268)' }} />`, errors: [error] },
    { code: `<p style={{ color: \`#fff\` }} />`, errors: [error] },
    { code: `const styles = { backgroundColor: 'hsl(210 40% 50%)' };`, errors: [error] },
    { code: `const styles = { 'border-color': '#ccc' };`, errors: [error] },
    { code: `const button = { border: '1px solid #e5e7eb' };`, errors: [error] },
    { code: 'const Box = styled.div`color: #333;`;', errors: [error] },
    { code: 'const Box = styled(Card)`background: rgb(0 0 0 / 0.5);`;', errors: [error] },
    { code: 'const x = css`fill: #ff0000;`;', errors: [error] },
  ],
});
