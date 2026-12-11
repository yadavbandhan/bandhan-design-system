import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InvoiceTable } from './InvoiceTable';
import { createInvoiceApi, sampleInvoices } from './invoices';
import type { Invoice } from './invoices';

/** Resolves immediately, so tests don't wait for the pretend network. */
const instant = (data: Invoice[] = sampleInvoices, failures = 0) =>
  createInvoiceApi({ data, delay: 0, failures });

async function renderLoaded(props: Partial<Parameters<typeof InvoiceTable>[0]> = {}) {
  const user = userEvent.setup();
  render(<InvoiceTable loadInvoices={instant()} {...props} />);
  await screen.findByText(/^Showing/);
  const table = () => screen.getByRole('table', { name: 'Invoices' });
  const dataRows = () => within(table()).getAllByRole('row').slice(1);
  return { user, table, dataRows };
}

describe('Data table pattern', () => {
  it('shows a busy table with placeholder rows while loading', () => {
    render(<InvoiceTable loadInvoices={createInvoiceApi({ never: true })} />);
    const table = screen.getByRole('table', { name: 'Invoices' });
    expect(table).toHaveAttribute('aria-busy', 'true');
    expect(within(table).getByRole('cell', { name: 'Loading invoices…' })).toBeInTheDocument();
  });

  it('loads the first page and announces the count', async () => {
    const { dataRows } = await renderLoaded();
    expect(dataRows()).toHaveLength(10);
    expect(screen.getByRole('status')).toHaveTextContent('Showing 1–10 of 48 invoices');
  });

  it('shows the newest invoices first', async () => {
    const { dataRows } = await renderLoaded();
    expect(dataRows()[0]).toHaveTextContent('INV-1048');
  });

  it('searches by customer name or invoice number and announces the result', async () => {
    const { user, dataRows } = await renderLoaded();
    await user.type(screen.getByRole('searchbox', { name: 'Search invoices' }), 'inv-1003');
    expect(dataRows()).toHaveLength(1);
    expect(dataRows()[0]).toHaveTextContent('INV-1003');
    expect(screen.getByRole('status')).toHaveTextContent('Showing 1 invoice');
  });

  it('filters by status with toggle buttons', async () => {
    const { user, dataRows } = await renderLoaded();
    const group = screen.getByRole('group', { name: 'Filter by status' });
    const overdue = within(group).getByRole('button', { name: 'Overdue' });
    await user.click(overdue);
    expect(overdue).toHaveAttribute('aria-pressed', 'true');
    expect(within(group).getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
    const expected = sampleInvoices.filter((i) => i.status === 'Overdue').length;
    expect(dataRows()).toHaveLength(expected);
    dataRows().forEach((row) => expect(row).toHaveTextContent('Overdue'));
  });

  it('sorts by a column', async () => {
    const { user, dataRows } = await renderLoaded();
    await user.click(screen.getByRole('button', { name: 'Amount' }));
    const smallest = Math.min(...sampleInvoices.map((i) => i.amount));
    expect(dataRows()[0]).toHaveTextContent(`₹${smallest.toLocaleString('en-IN')}`);
    expect(screen.getByRole('columnheader', { name: 'Amount' })).toHaveAttribute('aria-sort', 'ascending');
  });

  it('pages through results, with Previous and Next disabled at the ends', async () => {
    const { user, dataRows } = await renderLoaded();
    const pagination = screen.getByRole('navigation', { name: 'Pagination' });
    const previous = within(pagination).getByRole('button', { name: 'Previous' });
    const next = within(pagination).getByRole('button', { name: 'Next' });
    expect(previous).toBeDisabled();
    expect(pagination).toHaveTextContent('Page 1 of 5');

    await user.click(next);
    expect(pagination).toHaveTextContent('Page 2 of 5');
    expect(screen.getByRole('status')).toHaveTextContent('Showing 11–20 of 48 invoices');

    for (let i = 0; i < 3; i++) await user.click(next);
    expect(pagination).toHaveTextContent('Page 5 of 5');
    expect(next).toBeDisabled();
    expect(dataRows()).toHaveLength(8);
  });

  it('goes back to page 1 when the search changes', async () => {
    const { user } = await renderLoaded();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.type(screen.getByRole('searchbox'), 'a');
    expect(screen.getByRole('status')).toHaveTextContent(/^Showing 1–/);
  });

  it('explains when nothing matches and clears the filters', async () => {
    const { user, dataRows } = await renderLoaded();
    await user.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.getByText('No invoices match your filters')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('No invoices to show.');
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(dataRows()).toHaveLength(10);
  });

  it('shows a friendly empty state when there is no data at all', async () => {
    render(<InvoiceTable loadInvoices={instant([])} />);
    expect(await screen.findByText('No invoices yet')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });

  describe('when loading fails', () => {
    it('shows an alert with a retry button and disables the controls', async () => {
      render(<InvoiceTable loadInvoices={instant(sampleInvoices, Infinity)} />);
      const alert = await screen.findByRole('alert');
      expect(alert).toHaveTextContent("Couldn't load invoices");
      expect(within(alert).getByRole('button', { name: 'Try again' })).toBeInTheDocument();
      expect(screen.getByRole('searchbox')).toBeDisabled();
      expect(screen.queryByRole('table')).not.toBeInTheDocument();
    });

    it('loads again on retry and moves focus to the heading', async () => {
      const user = userEvent.setup();
      render(<InvoiceTable loadInvoices={instant(sampleInvoices, 1)} />);
      await user.click(await screen.findByRole('button', { name: 'Try again' }));
      await screen.findByText(/^Showing 1–10/);
      expect(screen.getByRole('heading', { name: 'Invoices' })).toHaveFocus();
    });

    it('keeps focus on Try again if the retry fails too', async () => {
      const user = userEvent.setup();
      render(<InvoiceTable loadInvoices={instant(sampleInvoices, 2)} />);
      await user.click(await screen.findByRole('button', { name: 'Try again' }));
      await waitFor(() => expect(screen.getByRole('button', { name: 'Try again' })).toHaveFocus());
    });
  });
});
