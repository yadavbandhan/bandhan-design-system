import { defineConfig } from 'vite';

// Builds the npm package into dist/: index.js (ES module) and styles.css
// (all tokens). Kept apart from vite.config.ts so Storybook and the local
// playground keep their normal app settings.
export default defineConfig({
  build: {
    lib: {
      entry: 'src/build-entry.ts',
      formats: ['es'],
      fileName: 'index',
      // A fixed name: changing it later would break everyone's import.
      cssFileName: 'styles',
    },
    copyPublicDir: false,
    sourcemap: true,
  },
});
