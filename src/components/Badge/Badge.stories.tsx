import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './Badge';

const tones = ['neutral', 'accent', 'success', 'warning', 'error'] as const;
const labels = { neutral: 'Draft', accent: 'New', success: 'Paid', warning: 'Pending', error: 'Overdue' };

const meta = {
  title: 'Components/Badge',
  component: Badge,
  args: { children: 'Paid', tone: 'success', variant: 'subtle' },
  argTypes: {
    tone: { control: 'inline-radio', options: tones },
    variant: { control: 'inline-radio', options: ['subtle', 'solid'] },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Subtle: Story = {
  render: (args) => (
    <div className="story-row">
      {tones.map((tone) => (
        <Badge {...args} key={tone} tone={tone} variant="subtle">
          {labels[tone]}
        </Badge>
      ))}
    </div>
  ),
};

/** Solid badges are loud. Use them for the one status that matters most on screen. */
export const Solid: Story = {
  render: (args) => (
    <div className="story-row">
      {tones.map((tone) => (
        <Badge {...args} key={tone} tone={tone} variant="solid">
          {labels[tone]}
        </Badge>
      ))}
    </div>
  ),
};

/** Badges sit next to the thing they describe. */
export const InContext: Story = {
  render: () => (
    <ul className="story-stack" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      <li className="story-row">
        Invoice INV-1042 <Badge tone="success">Paid</Badge>
      </li>
      <li className="story-row">
        Invoice INV-1043 <Badge tone="error">Overdue</Badge>
      </li>
      <li className="story-row">
        Inbox{' '}
        <Badge tone="accent">
          3<span className="bds-visually-hidden"> unread messages</span>
        </Badge>
      </li>
    </ul>
  ),
};
