import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Table } from './Table';
import type { TableColumn, TableProps, TableSort } from './Table';

interface Invoice {
  id: string;
  customer: string;
  amount: number;
  status: string;
}

const rows: Invoice[] = [
  { id: 'INV-1', customer: 'Asha', amount: 1200, status: 'Paid' },
  { id: 'INV-2', customer: 'Ravi', amount: 450, status: 'Overdue' },
];

const columns: TableColumn<Invoice>[] = [
  { key: 'customer', header: 'Customer', isRowHeader: true, sortable: true },
  {
    key: 'amount',
    header: 'Amount',
    align: 'end',
    sortable: true,
    cell: (row) => `₹${row.amount.toLocaleString('en-IN')}`,
  },
  { key: 'status', header: 'Status' },
];

function renderTable(props: Partial<TableProps<Invoice>> = {}) {
  return render(
    <Table caption="Invoices" columns={columns} rows={rows} getRowKey={(row) => row.id} {...props} />,
  );
}

describe('Table', () => {
  it('is named by its caption', () => {
    renderTable();
    expect(screen.getByRole('table', { name: 'Invoices' })).toBeInTheDocument();
  });

  it('keeps the name when the caption is visually hidden', () => {
    renderTable({ hideCaption: true });
    expect(screen.getByRole('table', { name: 'Invoices' })).toBeInTheDocument();
    expect(screen.getByText('Invoices')).toHaveClass('bds-visually-hidden');
  });

  it('renders column headers and one row per item', () => {
    renderTable();
    expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'Customer',
      'Amount',
      'Status',
    ]);
    // 1 header row + 2 data rows
    expect(screen.getAllByRole('row')).toHaveLength(3);
  });

  it('shows row[key] by default and uses a custom cell when given', () => {
    renderTable();
    const ravi = screen.getByRole('row', { name: /Ravi/ });
    expect(within(ravi).getByRole('cell', { name: 'Overdue' })).toBeInTheDocument();
    expect(within(ravi).getByRole('cell', { name: '₹450' })).toBeInTheDocument();
  });

  it('marks row header cells so screen readers announce them with each cell', () => {
    renderTable();
    expect(screen.getByRole('rowheader', { name: 'Asha' })).toHaveAttribute('scope', 'row');
  });

  it('aligns numeric columns to the end', () => {
    renderTable();
    expect(screen.getByRole('cell', { name: '₹1,200' })).toHaveClass('bds-table__cell--end');
  });

  it('shows the empty message across all columns when there are no rows', () => {
    renderTable({ rows: [], emptyMessage: 'No invoices yet.' });
    const empty = screen.getByRole('cell', { name: 'No invoices yet.' });
    expect(empty).toHaveAttribute('colspan', '3');
  });

  it('puts the table in a focusable, named region so it can be scrolled with the keyboard', async () => {
    const user = userEvent.setup();
    renderTable();
    const region = screen.getByRole('region', { name: 'Invoices' });
    await user.tab();
    expect(region).toHaveFocus();
  });

  describe('sorting', () => {
    it('shows no sort buttons without onSortChange', () => {
      renderTable();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Customer' })).not.toHaveAttribute('aria-sort');
    });

    it('marks sortable columns and the current sort with aria-sort', () => {
      renderTable({ sort: { key: 'amount', direction: 'descending' }, onSortChange: () => {} });
      expect(screen.getByRole('columnheader', { name: 'Amount' })).toHaveAttribute(
        'aria-sort',
        'descending',
      );
      expect(screen.getByRole('columnheader', { name: 'Customer' })).toHaveAttribute('aria-sort', 'none');
      expect(screen.getByRole('columnheader', { name: 'Status' })).not.toHaveAttribute('aria-sort');
    });

    it('sorts a new column ascending, then toggles its direction', async () => {
      function Sortable() {
        const [sort, setSort] = useState<TableSort | undefined>();
        return (
          <Table
            caption="Invoices"
            columns={columns}
            rows={rows}
            getRowKey={(row) => row.id}
            sort={sort}
            onSortChange={setSort}
          />
        );
      }
      const user = userEvent.setup();
      render(<Sortable />);
      const header = screen.getByRole('columnheader', { name: 'Amount' });
      const button = within(header).getByRole('button', { name: 'Amount' });

      await user.click(button);
      expect(header).toHaveAttribute('aria-sort', 'ascending');
      await user.click(button);
      expect(header).toHaveAttribute('aria-sort', 'descending');
      await user.click(button);
      expect(header).toHaveAttribute('aria-sort', 'ascending');
    });

    it('can be sorted with the keyboard', async () => {
      const onSortChange = vi.fn();
      const user = userEvent.setup();
      renderTable({ onSortChange });
      await user.tab(); // scroll region
      await user.tab(); // first sort button
      expect(screen.getByRole('button', { name: 'Customer' })).toHaveFocus();
      await user.keyboard('{Enter}');
      expect(onSortChange).toHaveBeenCalledWith({ key: 'customer', direction: 'ascending' });
    });

    it('does not reorder rows itself', async () => {
      const onSortChange = vi.fn();
      renderTable({ onSortChange });
      await userEvent.click(screen.getByRole('button', { name: 'Amount' }));
      const firstDataRow = screen.getAllByRole('row')[1];
      expect(firstDataRow).toHaveTextContent('Asha');
    });
  });

  it('applies density, sticky header and wrapper class', () => {
    renderTable({ density: 'compact', stickyHeader: true, className: 'tall' });
    expect(screen.getByRole('table')).toHaveClass('bds-table--compact', 'bds-table--sticky-header');
    expect(screen.getByRole('region')).toHaveClass('bds-table-wrapper', 'tall');
  });
});
