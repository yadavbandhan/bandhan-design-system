import { useRef, useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dialog } from './Dialog';
import type { DialogProps } from './Dialog';

function renderDialog(props: Partial<DialogProps> = {}) {
  const onClose = vi.fn();
  const utils = render(
    <Dialog open onClose={onClose} title="Delete project" {...props}>
      <p>This removes all of its files.</p>
    </Dialog>,
  );
  return { onClose, ...utils };
}

/** A page with a button that opens the dialog, as an app would use it. */
function Harness(props: Partial<DialogProps>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open dialog
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Rename file"
        footer={
          <button type="button" onClick={() => setOpen(false)}>
            Done
          </button>
        }
        {...props}
      >
        <input aria-label="File name" />
      </Dialog>
    </>
  );
}

describe('Dialog', () => {
  it('is not shown while closed', () => {
    renderDialog({ open: false });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens as a modal dialog named by its title and described by its description', () => {
    renderDialog({ description: 'You cannot undo this.' });
    const dialog = screen.getByRole('dialog', { name: 'Delete project' });
    expect(dialog).toHaveAccessibleDescription('You cannot undo this.');
    expect((dialog as HTMLDialogElement).open).toBe(true);
    expect(screen.getByRole('heading', { level: 2, name: 'Delete project' })).toBeInTheDocument();
  });

  it('renders its content and footer', () => {
    renderDialog({ footer: <button type="button">Delete</button> });
    expect(screen.getByText('This removes all of its files.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' }).parentElement).toHaveClass(
      'bds-dialog__footer',
    );
  });

  it('closes from the close button', async () => {
    const { onClose } = renderDialog();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('lets the close button label be translated', () => {
    renderDialog({ closeLabel: 'Fermer' });
    expect(screen.getByRole('button', { name: 'Fermer' })).toBeInTheDocument();
  });

  it('closes on Escape', async () => {
    const { onClose } = renderDialog();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  describe('backdrop clicks', () => {
    it('close the dialog', () => {
      const { onClose } = renderDialog();
      const dialog = screen.getByRole('dialog');
      fireEvent.pointerDown(dialog);
      fireEvent.click(dialog);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('do nothing when turned off', () => {
      const { onClose } = renderDialog({ closeOnBackdropClick: false });
      const dialog = screen.getByRole('dialog');
      fireEvent.pointerDown(dialog);
      fireEvent.click(dialog);
      expect(onClose).not.toHaveBeenCalled();
    });

    it('are not confused with clicks inside the dialog', async () => {
      const { onClose } = renderDialog();
      await userEvent.click(screen.getByText('This removes all of its files.'));
      expect(onClose).not.toHaveBeenCalled();
    });

    it('are not triggered by a text selection dragged out of the dialog', () => {
      const { onClose } = renderDialog();
      // Press inside the content, release over the backdrop: the browser
      // reports the click on the <dialog>, but it must not close.
      fireEvent.pointerDown(screen.getByText('This removes all of its files.'));
      fireEvent.click(screen.getByRole('dialog'));
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  it('closes without calling onClose when the parent sets open to false', async () => {
    const { onClose, rerender } = renderDialog();
    rerender(
      <Dialog open={false} onClose={onClose} title="Delete project">
        Content
      </Dialog>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    // The close event arrives a moment later; it must not call onClose.
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(onClose).not.toHaveBeenCalled();
  });

  describe('focus', () => {
    it('moves into the dialog when it opens', async () => {
      const user = userEvent.setup();
      render(<Harness />);
      await user.click(screen.getByRole('button', { name: 'Open dialog' }));
      expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
    });

    it('goes to initialFocusRef when given', async () => {
      function WithInitialFocus() {
        const inputRef = useRef<HTMLInputElement>(null);
        return (
          <Dialog open onClose={() => {}} title="Rename" initialFocusRef={inputRef}>
            <input ref={inputRef} aria-label="New name" />
          </Dialog>
        );
      }
      render(<WithInitialFocus />);
      expect(screen.getByRole('textbox', { name: 'New name' })).toHaveFocus();
    });

    it('returns to the button that opened it after Escape', async () => {
      const user = userEvent.setup();
      render(<Harness />);
      const trigger = screen.getByRole('button', { name: 'Open dialog' });
      await user.click(trigger);
      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(trigger).toHaveFocus();
    });

    it('returns to the button that opened it after an action in the footer', async () => {
      const user = userEvent.setup();
      render(<Harness />);
      const trigger = screen.getByRole('button', { name: 'Open dialog' });
      await user.click(trigger);
      await user.click(screen.getByRole('button', { name: 'Done' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });
  });

  it('applies size and class names', () => {
    renderDialog({ size: 'lg', className: 'extra' });
    expect(screen.getByRole('dialog')).toHaveClass('bds-dialog', 'bds-dialog--lg', 'extra');
  });
});
