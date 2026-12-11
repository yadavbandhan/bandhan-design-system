// Public entry point of the package: everything users import from
// '@yadavbandhan/design-system'. Components are exported from here
// starting with v0.2.0.
//
// The styles are a separate import: '@yadavbandhan/design-system/styles.css'.
import { version as packageVersion } from '../package.json';

/** The installed version of the design system, e.g. "0.1.0". */
export const version: string = packageVersion;

export * from './components/Button';
export * from './components/Input';
export * from './components/Badge';
export * from './components/Card';
export * from './components/Table';
export * from './components/Dialog';
export * from './components/Toast';
