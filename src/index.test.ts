import { version } from './index';
import pkg from '../package.json';

describe('package entry', () => {
  it('exports the version from package.json', () => {
    expect(version).toBe(pkg.version);
  });
});
