import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Card } from './Card';

const meta = {
  title: 'Components/Card',
  component: Card,
  args: {
    heading: 'Pro plan',
    description: 'Billed monthly. Renews on 1 January.',
    children: 'Unlimited projects, 50 GB of storage and priority support.',
    padding: 'md',
    elevation: 1,
    headingLevel: 3,
    as: 'div',
  },
  argTypes: {
    as: { control: 'inline-radio', options: ['div', 'section', 'article'] },
    padding: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    elevation: { control: 'inline-radio', options: [0, 1, 2] },
    headingLevel: { control: 'select', options: [2, 3, 4, 5, 6] },
    actions: { control: false },
    footer: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '28rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithActionsAndFooter: Story = {
  args: {
    actions: <Badge tone="success">Active</Badge>,
    footer: (
      <>
        <Button variant="secondary">Cancel plan</Button>
        <Button>Upgrade</Button>
      </>
    ),
  },
};

/** A section card becomes a landmark named by its heading, so screen reader users can jump to it. */
export const AsSection: Story = {
  args: {
    as: 'section',
    heading: 'Team members',
    description: '4 people have access to this workspace.',
    children: 'Asha Verma, Ravi Kumar, Meera Iyer and Kabir Shah.',
    actions: (
      <Button size="sm" variant="secondary">
        Invite
      </Button>
    ),
  },
};

export const Elevations: Story = {
  render: (args) => (
    <div className="story-stack">
      <Card {...args} elevation={0} heading="Elevation 0" description="Flat, with a border only." />
      <Card {...args} elevation={1} heading="Elevation 1" description="The default: a slight lift." />
      <Card {...args} elevation={2} heading="Elevation 2" description="Raised above the page." />
    </div>
  ),
};

export const Paddings: Story = {
  render: (args) => (
    <div className="story-stack">
      <Card {...args} padding="sm" heading="Small padding" description="16px, for dense layouts." />
      <Card {...args} padding="md" heading="Medium padding" description="24px, the default." />
      <Card {...args} padding="lg" heading="Large padding" description="32px, for spacious pages." />
    </div>
  ),
};
