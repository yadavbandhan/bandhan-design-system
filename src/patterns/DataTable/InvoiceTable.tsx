/**
 * Data table pattern: a complete, copyable example of a list page built from
 * the design system's components. It is documentation, not part of the npm
 * package, so apps can adapt it to their own data and API.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Button, Input, Table } from '../../index';
import type { TableColumn, TableSort } from '../../index';
import type { Invoice, InvoiceStatus } from './invoices';
import './data-table.css';

export interface InvoiceTableProps {
  /** Loads the invoices. Any async function works: fetch, a query library, a pretend API. */
  loadInvoices: () => Promise<Invoice[]>;
  /** Rows per page. Default 10. */
  pageSize?: number;
}

type LoadState = 'loading' | 'error' | 'ready';
type StatusFilter = 'All' | InvoiceStatus;

const statusFilters: StatusFilter[] = ['All', 'Paid', 'Pending', 'Overdue'];
const tones = { Paid: 'success', Pending: 'warning', Overdue: 'error' } as const;

const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const columns: TableColumn<Invoice>[] = [
  { key: 'id', header: 'Invoice', sortable: true, width: '8rem' },
  { key: 'customer', header: 'Customer', sortable: true, isRowHeader: true },
  { key: 'issued', header: 'Issued', sortable: true, cell: (row) => formatDate(row.issued) },
  { key: 'amount', header: 'Amount', sortable: true, align: 'end', cell: (row) => rupees(row.amount) },
  {
    key: 'status',
    header: 'Status',
    cell: (row) => <Badge tone={tones[row.status]}>{row.status}</Badge>,
  },
];

function compare(a: Invoice, b: Invoice, sort: TableSort): number {
  const key = sort.key as keyof Invoice;
  const order = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
  return sort.direction === 'ascending' ? order : -order;
}

export function InvoiceTable({ loadInvoices, pageSize = 10 }: InvoiceTableProps) {
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sort, setSort] = useState<TableSort>({ key: 'issued', direction: 'descending' });
  const [page, setPage] = useState(1);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const focusAfterRetry = useRef(false);

  // Load on first render and on every retry. Ignore answers to old requests.
  useEffect(() => {
    let current = true;
    loadInvoices().then(
      (data) => {
        if (!current) return;
        setInvoices(data);
        setLoadState('ready');
      },
      () => {
        if (current) setLoadState('error');
      },
    );
    return () => {
      current = false;
    };
  }, [loadInvoices, attempt]);

  // After a retry, the Retry button is gone; put focus somewhere useful so
  // keyboard and screen reader users aren't left on nothing.
  useEffect(() => {
    if (!focusAfterRetry.current || loadState === 'loading') return;
    focusAfterRetry.current = false;
    if (loadState === 'ready') headingRef.current?.focus();
    else retryRef.current?.focus();
  }, [loadState]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return invoices
      .filter((invoice) => statusFilter === 'All' || invoice.status === statusFilter)
      .filter(
        (invoice) =>
          !needle ||
          invoice.customer.toLowerCase().includes(needle) ||
          invoice.id.toLowerCase().includes(needle),
      )
      .sort((a, b) => compare(a, b, sort));
  }, [invoices, query, statusFilter, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const first = (currentPage - 1) * pageSize;
  const visible = filtered.slice(first, first + pageSize);
  const isFiltered = query.trim() !== '' || statusFilter !== 'All';

  // Any change to what is shown starts again at page 1.
  function updateQuery(value: string) {
    setQuery(value);
    setPage(1);
  }
  function updateStatus(value: StatusFilter) {
    setStatusFilter(value);
    setPage(1);
  }
  function updateSort(value: TableSort) {
    setSort(value);
    setPage(1);
  }
  function clearFilters() {
    setQuery('');
    setStatusFilter('All');
    setPage(1);
  }
  function retry() {
    focusAfterRetry.current = true;
    setLoadState('loading');
    setAttempt((n) => n + 1);
  }

  const resultSummary =
    loadState !== 'ready'
      ? ''
      : filtered.length === 0
        ? 'No invoices to show.'
        : filtered.length === 1
          ? 'Showing 1 invoice'
          : `Showing ${first + 1}–${first + visible.length} of ${filtered.length} invoices`;

  const emptyMessage =
    invoices.length === 0 ? (
      <div className="dt-empty">
        <strong>No invoices yet</strong>
        <span>Invoices you create will appear here.</span>
      </div>
    ) : (
      <div className="dt-empty">
        <strong>No invoices match your filters</strong>
        <span>Try a different search or status.</span>
        <Button variant="secondary" size="sm" onClick={clearFilters}>
          Clear filters
        </Button>
      </div>
    );

  return (
    // A plain div, not a <section>: the table's scroll area is already a
    // landmark named "Invoices", and two identical landmarks confuse screen
    // reader navigation (axe: landmark-unique).
    <div className="dt">
      <div className="dt-header">
        <h2 ref={headingRef} tabIndex={-1} className="dt-heading">
          Invoices
        </h2>
        {/* Announces the new count after every search, filter or page change. */}
        <p className="dt-summary" role="status">
          {resultSummary}
        </p>
      </div>

      <div className="dt-toolbar">
        <Input
          label="Search invoices"
          hideLabel
          type="search"
          placeholder="Search by customer or invoice"
          value={query}
          onChange={(event) => updateQuery(event.target.value)}
          className="dt-search"
          disabled={loadState === 'error'}
        />
        <div role="group" aria-label="Filter by status" className="dt-filters">
          {statusFilters.map((status) => (
            <Button
              key={status}
              variant="secondary"
              size="sm"
              aria-pressed={statusFilter === status}
              onClick={() => updateStatus(status)}
              disabled={loadState === 'error'}
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      {loadState === 'error' ? (
        <div className="dt-error" role="alert">
          <strong>Couldn't load invoices</strong>
          <span>Check your connection and try again. Nothing was changed.</span>
          <Button ref={retryRef} variant="secondary" size="sm" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : (
        <Table
          caption="Invoices"
          hideCaption
          columns={columns}
          rows={visible}
          getRowKey={(row) => row.id}
          sort={sort}
          onSortChange={updateSort}
          loading={loadState === 'loading'}
          loadingRows={pageSize}
          loadingLabel="Loading invoices…"
          emptyMessage={emptyMessage}
        />
      )}

      {loadState === 'ready' && filtered.length > pageSize && (
        <nav className="dt-pagination" aria-label="Pagination">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="dt-page">
            Page {currentPage} of {pageCount}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage(currentPage + 1)}
            disabled={currentPage === pageCount}
          >
            Next
          </Button>
        </nav>
      )}

      {isFiltered && loadState === 'ready' && filtered.length > 0 && (
        <div className="dt-footer">
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
