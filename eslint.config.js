import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import storybook from 'eslint-plugin-storybook';
import designSystem from './eslint-plugin/index.js';

export default tseslint.config(
  { ignores: ['dist', 'storybook-static', 'coverage', 'artifact-source'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
      // Accessibility rules: catch missing labels, bad ARIA and non-interactive handlers.
      jsxA11y.configs.strict,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  ...storybook.configs['flat/recommended'],
  // The repo follows its own rule: tokens, never hand-written colors.
  designSystem.configs.recommended,
);
