import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { DemoApp } from './DemoApp';

afterEach(() => {
  delete document.documentElement.dataset.theme;
});

describe('DemoApp (with and without comparison page)', () => {
  it('has no axe violations', async () => {
    const { container } = render(<DemoApp />);
    const results = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
      iframes: false,
    });
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  it('shows the hand-built screen in a titled frame that follows the theme', async () => {
    const user = userEvent.setup();
    render(<DemoApp />);
    const frame = screen.getByTitle('Billing screen built without a design system');
    expect(frame).toHaveAttribute('src', 'without.html?theme=light');

    await user.click(screen.getByRole('button', { name: 'Dark mode' }));
    expect(screen.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(screen.getByTitle('Billing screen built without a design system')).toHaveAttribute(
      'src',
      'without.html?theme=dark',
    );
  });

  it('explains form errors and focuses the first one', async () => {
    const user = userEvent.setup();
    render(<DemoApp />);
    await user.click(screen.getByRole('button', { name: 'Send invite' }));

    const name = screen.getByLabelText('Name');
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription(/Enter their name/);

    await user.type(name, 'Asha');
    await user.type(screen.getByLabelText('Email'), 'asha');
    await user.click(screen.getByRole('button', { name: 'Send invite' }));
    expect(screen.getByLabelText('Email')).toHaveFocus();
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(/like name@example.com/);
  });

  it('sends an invite and announces it', async () => {
    const user = userEvent.setup();
    render(<DemoApp />);
    await user.type(screen.getByLabelText('Name'), 'Asha');
    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.click(screen.getByRole('button', { name: 'Send invite' }));

    expect(await screen.findByText('Invite sent to asha@example.com')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveValue('');
  });

  it('deletes an invoice after confirming, moves focus to the next one, and can undo', async () => {
    const user = userEvent.setup();
    render(<DemoApp />);
    const table = screen.getByRole('table', { name: 'Recent invoices' });

    await user.click(within(table).getByRole('button', { name: 'Delete INV-1043' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete INV-1043?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete invoice' }));

    await waitFor(() => expect(within(table).queryByText('INV-1043')).not.toBeInTheDocument());
    await waitFor(() =>
      expect(within(table).getByRole('button', { name: 'Delete INV-1044' })).toHaveFocus(),
    );

    await user.click(await screen.findByRole('button', { name: 'Undo' }));
    expect(within(table).getByText('INV-1043')).toBeInTheDocument();
  });

  it('moves focus to the heading after deleting the last invoice', async () => {
    const user = userEvent.setup();
    render(<DemoApp />);
    const table = screen.getByRole('table', { name: 'Recent invoices' });

    for (const id of ['INV-1042', 'INV-1043', 'INV-1044', 'INV-1045', 'INV-1046']) {
      await user.click(within(table).getByRole('button', { name: `Delete ${id}` }));
      const dialog = await screen.findByRole('dialog', { name: `Delete ${id}?` });
      await user.click(within(dialog).getByRole('button', { name: 'Delete invoice' }));
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    }

    expect(screen.getByText('No invoices. New invoices will appear here.')).toBeInTheDocument();
    await act(async () => {});
    expect(screen.getByRole('heading', { name: 'Recent invoices' })).toHaveFocus();
  });
});
