import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button';
import { Input } from './Input';

const meta = {
  title: 'Components/Input',
  component: Input,
  args: {
    label: 'Email',
    hint: "We'll send the invite here.",
    placeholder: 'name@example.com',
    type: 'email',
    size: 'md',
    required: false,
    disabled: false,
    hideLabel: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    error: { control: 'text' },
    onChange: { action: 'changed' },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '24rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithError: Story = {
  args: {
    defaultValue: 'asha@',
    error: 'Enter an email address like name@example.com.',
  },
};

/** The asterisk is visual only; screen readers hear "required" from the native attribute. */
export const Required: Story = {
  args: { required: true },
};

export const Disabled: Story = {
  args: { label: 'Workspace', type: 'text', hint: undefined, defaultValue: 'Design team', disabled: true },
};

/** Hide the label only when the purpose is obvious from what is next to it. */
export const HiddenLabel: Story = {
  args: { label: 'Search invoices', hideLabel: true, type: 'search', hint: undefined, placeholder: 'Search' },
  render: (args) => (
    <form role="search" className="story-row" onSubmit={(event) => event.preventDefault()}>
      <Input {...args} className="story-grow" />
      <Button type="submit" variant="secondary">
        Search
      </Button>
    </form>
  ),
};

export const Sizes: Story = {
  args: { hint: undefined },
  render: (args) => (
    <div className="story-stack">
      <Input {...args} size="sm" label="Small" />
      <Input {...args} size="md" label="Medium" />
      <Input {...args} size="lg" label="Large" />
    </div>
  ),
};

function ValidationDemo() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const valid = /^\S+@\S+\.\S+$/.test(email);
  return (
    <form
      noValidate
      className="story-stack"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
    >
      <Input
        label="Email"
        type="email"
        required
        hint="We'll send the invite here."
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={submitted && !valid ? 'Enter an email address like name@example.com.' : undefined}
      />
      <div className="story-row">
        <Button type="submit">Send invite</Button>
      </div>
      {submitted && valid && <p role="status">Invite sent to {email}.</p>}
    </form>
  );
}

/** Show errors after the user submits, not while they are still typing. */
export const Validation: Story = {
  render: () => <ValidationDemo />,
};
