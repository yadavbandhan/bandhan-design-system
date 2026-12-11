// Builds the "with and without a design system" comparison page into
// storybook-static/demo, so GitHub Pages serves it next to Storybook:
// https://yadavbandhan.github.io/bandhan-design-system/demo/
// Run it after `npm run build-storybook`, which empties storybook-static.
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { packageAlias } from './vite.config';

const root = resolve(import.meta.dirname, 'demo');

export default defineConfig({
  root,
  base: './',
  plugins: [react()],
  resolve: { alias: packageAlias },
  build: {
    outDir: resolve(import.meta.dirname, 'storybook-static/demo'),
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        index: resolve(root, 'index.html'),
        without: resolve(root, 'without.html'),
      },
    },
  },
});
