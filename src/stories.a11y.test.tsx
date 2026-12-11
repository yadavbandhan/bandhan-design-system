/**
 * Renders every Storybook story and checks it with axe, the same engine as
 * Storybook's accessibility panel. A new story is checked automatically.
 *
 * jsdom has no layout or rendering, so axe's color contrast rule is off here:
 * contrast is covered by the token tests instead. The "region" rule is off
 * because a single story is not a whole page with landmarks.
 */
import type { ComponentType } from 'react';
import { render } from '@testing-library/react';
import { composeStories, setProjectAnnotations } from '@storybook/react-vite';
import axe from 'axe-core';
import preview from '../.storybook/preview';

setProjectAnnotations(preview);

type StoriesModule = Parameters<typeof composeStories>[0];

const modules = import.meta.glob<StoriesModule>('./**/*.stories.tsx', { eager: true });

const options: axe.RunOptions = {
  rules: {
    'color-contrast': { enabled: false },
    region: { enabled: false },
  },
};

function describeViolations(violations: axe.Result[]): string[] {
  return violations.map(
    (v) => `${v.id}: ${v.help}\n  ${v.nodes.map((n) => n.target.join(' ')).join('\n  ')}`,
  );
}

describe.each(Object.entries(modules))('%s', (_path, module) => {
  // The glob loses each file's own types; every composed story is a component.
  const stories = Object.entries(composeStories(module)) as Array<[string, ComponentType]>;

  it.each(stories)('%s has no accessibility violations', async (_name, Story) => {
    const { container } = render(<Story />);
    const results = await axe.run(container, options);
    expect(describeViolations(results.violations)).toEqual([]);
  });
});
