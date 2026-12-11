import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';

/**
 * Lets code in this repo (the comparison page) import the package by its
 * published name, like any app would, while using the source files here.
 */
export const packageAlias = [
  {
    find: /^@yadavbandhan\/design-system$/,
    replacement: resolve(import.meta.dirname, 'src/index.ts'),
  },
  {
    find: /^@yadavbandhan\/design-system\/styles\.css$/,
    replacement: resolve(import.meta.dirname, 'src/styles.css'),
  },
];

export default defineConfig({
  plugins: [react()],
  resolve: { alias: packageAlias },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: true,
  },
});
