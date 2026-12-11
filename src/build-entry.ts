// Entry for the library build only (vite.lib.config.ts). It pulls in the
// CSS so Vite writes dist/styles.css, and re-exports the public API.
// Not part of the public API itself: import from './index' instead.
import './tokens/index.css';

export * from './index';
