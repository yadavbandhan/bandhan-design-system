import type { Preview } from '@storybook/react-vite';
import '../src/styles.css';
import './preview.css';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // Fail the a11y panel check on violations instead of only listing them.
      test: 'error',
    },
    options: {
      storySort: {
        order: [
          'Introduction',
          'Foundations',
          ['Colors', 'Typography', 'Spacing and shape'],
          'Components',
          'Patterns',
          'Guidelines',
          [
            'Choosing components',
            'Tokens and theming',
            'Writing',
            'Accessibility checklist',
            'Using with AI assistants',
          ],
        ],
      },
    },
  },
  // A light/dark switch in the toolbar. It sets data-theme on <html>,
  // exactly as an app using the design system would.
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
  },
  decorators: [
    (Story, context) => {
      // Docs pages have a light background, so stories embedded in them stay
      // light. The toolbar switch applies on the canvas (single story) view.
      const theme = context.viewMode === 'docs' ? 'light' : (context.globals.theme as string);
      document.documentElement.dataset.theme = theme;
      return Story();
    },
  ],
};

export default preview;
