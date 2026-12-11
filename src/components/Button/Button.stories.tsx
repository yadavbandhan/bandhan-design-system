import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRightIcon, PlusIcon, TrashIcon } from '../../docs/story-icons';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: {
    children: 'Save changes',
    variant: 'primary',
    size: 'md',
    loading: false,
    disabled: false,
    fullWidth: false,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    iconStart: { control: false },
    iconEnd: { control: false },
    onClick: { action: 'clicked' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="story-row">
      <Button {...args} variant="primary">
        Primary
      </Button>
      <Button {...args} variant="secondary">
        Secondary
      </Button>
      <Button {...args} variant="ghost">
        Ghost
      </Button>
      <Button {...args} variant="danger">
        Delete
      </Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="story-row">
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="md">
        Medium
      </Button>
      <Button {...args} size="lg">
        Large
      </Button>
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="story-row">
      <Button {...args} iconStart={<PlusIcon />}>
        New project
      </Button>
      <Button {...args} variant="secondary" iconEnd={<ArrowRightIcon />}>
        Continue
      </Button>
      <Button {...args} variant="danger" iconStart={<TrashIcon />}>
        Delete
      </Button>
    </div>
  ),
};

/** An icon-only button needs an aria-label, because it has no visible text. */
export const IconOnly: Story = {
  args: {
    variant: 'ghost',
    'aria-label': 'Add item',
    children: <PlusIcon />,
  },
};

function ToggleGroup() {
  const [selected, setSelected] = useState('All');
  return (
    <div role="group" aria-label="Filter by status" className="story-row">
      {['All', 'Paid', 'Pending', 'Overdue'].map((status) => (
        <Button
          key={status}
          variant="secondary"
          size="sm"
          aria-pressed={selected === status}
          onClick={() => setSelected(status)}
        >
          {status}
        </Button>
      ))}
    </div>
  );
}

/** With aria-pressed, a secondary or ghost button works as a toggle, e.g. for filters. Screen readers hear "pressed". */
export const Toggle: Story = {
  render: () => <ToggleGroup />,
};

export const Loading: Story = {
  args: { loading: true, children: 'Saving' },
};

export const Disabled: Story = {
  render: (args) => (
    <div className="story-row">
      <Button {...args} disabled>
        Primary
      </Button>
      <Button {...args} variant="secondary" disabled>
        Secondary
      </Button>
    </div>
  ),
};

export const FullWidth: Story = {
  args: { fullWidth: true, children: 'Create account' },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '20rem' }}>
        <Story />
      </div>
    ),
  ],
};
