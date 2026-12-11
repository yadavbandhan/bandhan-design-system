import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from '../Button';
import { Input } from '../Input';
import { Dialog } from './Dialog';
import type { DialogProps } from './Dialog';

/** Dialogs open from a button, like in an app. Its own state replaces the open and onClose args. */
function DialogDemo({ trigger, ...props }: DialogProps & { trigger: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {trigger}
      </Button>
      <Dialog
        {...props}
        open={open}
        onClose={close}
        footer={
          props.footer ?? (
            <>
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
              <Button variant="danger" onClick={close}>
                Delete project
              </Button>
            </>
          )
        }
      />
    </>
  );
}

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  args: {
    open: false,
    onClose: fn(),
    title: 'Delete project?',
    description: "This removes the project and its 24 files. You can't undo this.",
    size: 'sm',
    closeOnBackdropClick: true,
  },
  argTypes: {
    open: { control: false },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    footer: { control: false },
    initialFocusRef: { control: false },
  },
  render: (args) => <DialogDemo {...args} trigger="Delete project" />,
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A destructive action asks for confirmation, and says exactly what will happen. */
export const Confirm: Story = {};

function FormDialog() {
  const [open, setOpen] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Rename file
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title="Rename file"
        initialFocusRef={nameRef}
        closeOnBackdropClick={false}
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" form="rename-form">
              Save
            </Button>
          </>
        }
      >
        <form
          id="rename-form"
          onSubmit={(event) => {
            event.preventDefault();
            close();
          }}
        >
          <Input ref={nameRef} label="File name" defaultValue="Q4 report.pdf" />
        </form>
      </Dialog>
    </>
  );
}

/**
 * Focus starts in the field (initialFocusRef), and backdrop clicks are off
 * so a stray click doesn't throw away what was typed.
 */
export const WithForm: Story = {
  render: () => <FormDialog />,
};

/** Long content scrolls inside the dialog; the title and buttons stay in view. */
export const LongContent: Story = {
  args: {
    title: 'Terms of service',
    description: 'Please read before continuing.',
    size: 'md',
    children: Array.from({ length: 12 }, (_, i) => (
      <p key={i}>
        {i + 1}. You agree to use the service lawfully and to keep your account details safe. We may
        update these terms and will tell you about important changes by email.
      </p>
    )),
  },
  render: (args) => (
    <DialogDemo
      {...args}
      trigger="Read terms"
      footer={<Button>Accept</Button>}
    />
  ),
};
