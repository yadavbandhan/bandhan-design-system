import { useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '../Badge';
import { Table } from './Table';
import type { TableColumn, TableProps, TableSort } from './Table';

interface Invoice {
  id: string;
  customer: string;
  issued: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
}

const invoices: Invoice[] = [
  { id: 'INV-1042', customer: 'Asha Verma', issued: '2026-11-02', amount: 12500, status: 'Paid' },
  { id: 'INV-1043', customer: 'Ravi Kumar', issued: '2026-11-05', amount: 4800, status: 'Overdue' },
  { id: 'INV-1044', customer: 'Meera Iyer', issued: '2026-11-12', amount: 23000, status: 'Pending' },
  { id: 'INV-1045', customer: 'Kabir Shah', issued: '2026-11-18', amount: 950, status: 'Paid' },
  { id: 'INV-1046', customer: 'Nisha Rao', issued: '2026-11-21', amount: 7600, status: 'Paid' },
  { id: 'INV-1047', customer: 'Arjun Mehta', issued: '2026-11-27', amount: 15200, status: 'Pending' },
  { id: 'INV-1048', customer: 'Priya Nair', issued: '2026-12-01', amount: 3100, status: 'Overdue' },
  { id: 'INV-1049', customer: 'Dev Malhotra', issued: '2026-12-04', amount: 18400, status: 'Paid' },
];

const tones = { Paid: 'success', Pending: 'warning', Overdue: 'error' } as const;
const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
const date = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const columns: TableColumn<Invoice>[] = [
  { key: 'id', header: 'Invoice', sortable: true },
  { key: 'customer', header: 'Customer', sortable: true, isRowHeader: true },
  { key: 'issued', header: 'Issued', sortable: true, cell: (row) => date(row.issued) },
  { key: 'amount', header: 'Amount', align: 'end', sortable: true, cell: (row) => rupees(row.amount) },
  { key: 'status', header: 'Status', cell: (row) => <Badge tone={tones[row.status]}>{row.status}</Badge> },
];

const meta = {
  title: 'Components/Table',
  component: Table<Invoice>,
  args: {
    caption: 'Invoices',
    hideCaption: false,
    columns,
    rows: invoices.slice(0, 4),
    getRowKey: (row: Invoice) => row.id,
    density: 'comfortable',
    stickyHeader: false,
  },
  argTypes: {
    density: { control: 'inline-radio', options: ['comfortable', 'compact'] },
    columns: { control: false },
    rows: { control: false },
    getRowKey: { control: false },
    sort: { control: false },
  },
} satisfies Meta<typeof Table<Invoice>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

function SortableTable(props: TableProps<Invoice>) {
  const [sort, setSort] = useState<TableSort>({ key: 'issued', direction: 'descending' });
  const rows = useMemo(() => {
    const key = sort.key as keyof Invoice;
    const factor = sort.direction === 'ascending' ? 1 : -1;
    return [...props.rows].sort((a, b) => (a[key] > b[key] ? factor : a[key] < b[key] ? -factor : 0));
  }, [props.rows, sort]);
  return <Table {...props} rows={rows} sort={sort} onSortChange={setSort} />;
}

/** Press a header to sort. The table reports the new sort; your code sorts the rows. */
export const Sortable: Story = {
  args: { rows: invoices },
  render: (args) => <SortableTable {...args} />,
};

export const Compact: Story = {
  args: { rows: invoices, density: 'compact' },
};

/** Placeholder rows while data loads. Match loadingRows to the page size so the layout doesn't jump. */
export const Loading: Story = {
  args: { loading: true, loadingRows: 4 },
};

export const Empty: Story = {
  args: { rows: [], emptyMessage: 'No invoices yet. Create one to get started.' },
};

/** Give the wrapper a max height with className; the header stays visible while rows scroll. */
export const StickyHeader: Story = {
  args: { rows: invoices, stickyHeader: true, className: 'story-scroll' },
};

/** Hide the caption when a visible heading right above the table already names it. */
export const HiddenCaption: Story = {
  args: { hideCaption: true },
  render: (args) => (
    <div>
      <h3 style={{ margin: '0 0 var(--space-3)' }}>Invoices</h3>
      <Table {...args} />
    </div>
  ),
};
