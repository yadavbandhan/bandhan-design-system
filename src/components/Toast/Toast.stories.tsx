import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button';
import { ToastProvider } from './ToastProvider';
import { useToast } from './useToast';

function ToneButtons() {
  const { toast } = useToast();
  return (
    <div className="story-row">
      <Button variant="secondary" onClick={() => toast({ title: 'Link copied' })}>
        Neutral
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ title: 'Changes saved', description: 'Your profile is up to date.', tone: 'success' })}
      >
        Success
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ title: 'Storage almost full', description: '92% of 50 GB used.', tone: 'warning' })}
      >
        Warning
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ title: 'Upload failed', description: 'Check your connection and try again.', tone: 'error' })}
      >
        Error
      </Button>
    </div>
  );
}

function UndoButton() {
  const { toast } = useToast();
  return (
    <Button
      variant="secondary"
      onClick={() =>
        toast({
          title: 'Message deleted',
          action: { label: 'Undo', onClick: () => toast({ title: 'Message restored', tone: 'success' }) },
        })
      }
    >
      Delete message
    </Button>
  );
}

function PersistentButton() {
  const { toast } = useToast();
  return (
    <Button
      variant="secondary"
      onClick={() =>
        toast({
          title: 'You are offline',
          description: 'Changes will sync when you reconnect.',
          tone: 'warning',
          duration: null,
        })
      }
    >
      Go offline
    </Button>
  );
}

const meta = {
  title: 'Components/Toast',
  component: ToastProvider,
  args: { duration: 5000, max: 3, children: null },
  argTypes: {
    children: { control: false },
    duration: { control: { type: 'number', step: 1000 } },
    max: { control: { type: 'number', min: 1, max: 5 } },
  },
} satisfies Meta<typeof ToastProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Tones: Story = {
  render: (args) => (
    <ToastProvider {...args}>
      <ToneButtons />
    </ToastProvider>
  ),
};

/** A toast with an action stays until dismissed, so nobody misses the Undo. */
export const WithAction: Story = {
  render: (args) => (
    <ToastProvider {...args}>
      <UndoButton />
    </ToastProvider>
  ),
};

/** duration: null keeps a toast until the user dismisses it, for ongoing states. */
export const Persistent: Story = {
  render: (args) => (
    <ToastProvider {...args}>
      <PersistentButton />
    </ToastProvider>
  ),
};
