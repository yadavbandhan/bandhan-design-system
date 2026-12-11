import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';
import pkg from '../package.json';

// Show the current version next to the title in the sidebar, on every page.
// It is read from package.json, which Changesets updates on each release,
// so it never needs to be edited by hand.
addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: `Bandhan Design System v${pkg.version}`,
    brandUrl: 'https://github.com/yadavbandhan/bandhan-design-system',
    brandTarget: '_blank',
  }),
});
