import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Badge,
  Button,
  Card,
  Dialog,
  Input,
  Table,
  useToast,
} from '@yadavbandhan/design-system';
import type { BadgeTone, TableColumn, TableSort } from '@yadavbandhan/design-system';
import { demoInvoices, formatAmount } from './invoices';
import type { DemoInvoice, InvoiceStatus } from './invoices';

const statusBadge: Record<InvoiceStatus, { label: string; tone: BadgeTone }> = {
  paid: { label: 'Paid', tone: 'success' },
  due: { label: 'Due', tone: 'warning' },
  overdue: { label: 'Overdue', tone: 'error' },
  draft: { label: 'Draft', tone: 'neutral' },
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InviteForm() {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: { name?: string; email?: string } = {};
    if (!name.trim()) next.name = 'Enter their name.';
    if (!email.trim()) next.email = 'Enter an email address.';
    else if (!EMAIL_PATTERN.test(email.trim())) {
      next.email = 'Enter an email address like name@example.com.';
    }
    setErrors(next);

    // Move focus to the first problem, so screen readers announce its error.
    if (next.name) nameRef.current?.focus();
    else if (next.email) emailRef.current?.focus();
    else {
      toast({ title: `Invite sent to ${email.trim()}`, tone: 'success' });
      setName('');
      setEmail('');
    }
  }

  return (
    <Card
      as="section"
      heading="Invite a teammate"
      headingLevel={4}
      description="They'll get an email with a link to join."
    >
      <form className="demo-form" noValidate onSubmit={handleSubmit}>
        <Input
          ref={nameRef}
          label="Name"
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={errors.name}
        />
        <Input
          ref={emailRef}
          label="Email"
          type="email"
          autoComplete="off"
          hint="We'll send the invite here."
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />
        <div>
          <Button type="submit">Send invite</Button>
        </div>
      </form>
    </Card>
  );
}

function InvoiceList() {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState(demoInvoices);
  const [sort, setSort] = useState<TableSort>({ key: 'id', direction: 'ascending' });
  const [pending, setPending] = useState<DemoInvoice | null>(null);
  // After a delete, the button that had focus is gone: move focus to the
  // next row's delete button, or to the heading when the list is empty.
  const focusAfterDelete = useRef<string | null>(null);
  const deleteButtons = useRef(new Map<string, HTMLButtonElement>());
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Runs after the render that removed the row, once the dialog has closed.
  useEffect(() => {
    if (focusAfterDelete.current === null) return;
    const target = deleteButtons.current.get(focusAfterDelete.current) ?? headingRef.current;
    focusAfterDelete.current = null;
    target?.focus();
  });

  const sorted = [...invoices].sort((a, b) => {
    const order =
      sort.key === 'amount' ? a.amount - b.amount : a.id.localeCompare(b.id);
    return sort.direction === 'ascending' ? order : -order;
  });

  function confirmDelete() {
    if (!pending) return;
    const removed = pending;
    const index = sorted.findIndex((invoice) => invoice.id === removed.id);
    const next = sorted[index + 1] ?? sorted[index - 1];
    setInvoices((current) => current.filter((invoice) => invoice.id !== removed.id));
    setPending(null);
    focusAfterDelete.current = next ? next.id : '';
    toast({
      title: `${removed.id} deleted`,
      action: {
        label: 'Undo',
        onClick: () => setInvoices((current) => [...current, removed]),
      },
    });
  }

  const columns: TableColumn<DemoInvoice>[] = [
    { key: 'id', header: 'Invoice', isRowHeader: true, sortable: true },
    { key: 'client', header: 'Client' },
    {
      key: 'amount',
      header: 'Amount',
      align: 'end',
      sortable: true,
      cell: (invoice) => formatAmount(invoice.amount),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (invoice) => (
        <Badge tone={statusBadge[invoice.status].tone}>{statusBadge[invoice.status].label}</Badge>
      ),
    },
    {
      key: 'actions',
      header: <span className="bds-visually-hidden">Actions</span>,
      align: 'end',
      cell: (invoice) => (
        <Button
          ref={(element) => {
            if (element) deleteButtons.current.set(invoice.id, element);
            else deleteButtons.current.delete(invoice.id);
          }}
          variant="ghost"
          size="sm"
          aria-label={`Delete ${invoice.id}`}
          onClick={() => setPending(invoice)}
        >
          <TrashIcon />
        </Button>
      ),
    },
  ];

  return (
    <div className="demo-invoices">
      <h4 ref={headingRef} tabIndex={-1} className="demo-invoices__heading">
        Recent invoices
      </h4>
      <Table
        caption="Recent invoices"
        hideCaption
        columns={columns}
        rows={sorted}
        getRowKey={(invoice) => invoice.id}
        sort={sort}
        onSortChange={setSort}
        emptyMessage="No invoices. New invoices will appear here."
      />
      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        size="sm"
        title={`Delete ${pending?.id ?? 'invoice'}?`}
        description="The client won't be able to pay it anymore."
        footer={
          <>
            <Button variant="secondary" onClick={() => setPending(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete invoice
            </Button>
          </>
        }
      />
    </div>
  );
}

/** The billing screen, built with the design system. */
export function WithScreen() {
  return (
    <div className="demo-screen">
      <h3 className="demo-screen__title">Billing</h3>
      <InviteForm />
      <InvoiceList />
    </div>
  );
}
