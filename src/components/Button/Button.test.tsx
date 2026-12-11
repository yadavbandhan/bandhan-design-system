import { createRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('renders a button named by its label', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('defaults to type="button" so it never submits a form by accident', async () => {
    const onSubmit = vi.fn();
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <Button>Plain</Button>
        <Button type="submit">Send</Button>
      </form>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Plain' }));
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('can be used with the keyboard: Tab to focus, Enter and Space to press', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={onClick}>Save</Button>);
    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  describe('while loading', () => {
    it('is marked busy and disabled for assistive technology', () => {
      render(<Button loading>Save</Button>);
      const button = screen.getByRole('button', { name: 'Save' });
      expect(button).toHaveAttribute('aria-busy', 'true');
      expect(button).toHaveAttribute('aria-disabled', 'true');
    });

    it('ignores clicks but stays focusable', async () => {
      const onClick = vi.fn();
      const user = userEvent.setup();
      render(
        <Button loading onClick={onClick}>
          Save
        </Button>,
      );
      await user.tab();
      expect(screen.getByRole('button')).toHaveFocus();
      await user.click(screen.getByRole('button'));
      await user.keyboard('{Enter}');
      expect(onClick).not.toHaveBeenCalled();
    });

    it('replaces the start icon with a spinner hidden from screen readers', () => {
      render(
        <Button loading iconStart={<svg data-testid="icon" />}>
          Save
        </Button>,
      );
      expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
      expect(document.querySelector('.bds-spinner')).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('applies variant and size classes', () => {
    render(
      <Button variant="danger" size="lg" fullWidth>
        Delete
      </Button>,
    );
    expect(screen.getByRole('button')).toHaveClass(
      'bds-button',
      'bds-button--danger',
      'bds-button--lg',
      'bds-button--full',
    );
  });

  it('defaults to the primary variant and medium size', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button')).toHaveClass('bds-button--primary', 'bds-button--md');
  });

  it('renders icons before and after the label', () => {
    render(
      <Button iconStart={<svg data-testid="start" />} iconEnd={<svg data-testid="end" />}>
        Next
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Next' });
    expect(button.firstElementChild).toContainElement(screen.getByTestId('start'));
    expect(button.lastElementChild).toContainElement(screen.getByTestId('end'));
  });

  it('works as a toggle button with aria-pressed', async () => {
    function Toggle() {
      const [on, setOn] = useState(false);
      return (
        <Button variant="secondary" aria-pressed={on} onClick={() => setOn(!on)}>
          Overdue only
        </Button>
      );
    }
    render(<Toggle />);
    const button = screen.getByRole('button', { name: 'Overdue only' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('passes through native props, class names and the ref', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} className="extra" aria-label="Close dialog" data-track="close">
        ×
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Close dialog' });
    expect(button).toHaveClass('bds-button', 'extra');
    expect(button).toHaveAttribute('data-track', 'close');
    expect(ref.current).toBe(button);
  });
});
