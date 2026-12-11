import { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Dialog,
  Input,
  Table,
  ToastProvider,
  useToast,
  version,
} from './index';
import type { TableColumn, TableSort } from './index';

/**
 * Local playground for trying components outside Storybook.
 * Run with `npm run dev`.
 */
export function App() {
  return (
    <ToastProvider>
      <Playground />
    </ToastProvider>
  );
}

interface Invoice {
  id: string;
  customer: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
}

const invoices: Invoice[] = [
  { id: 'INV-1042', customer: 'Asha Verma', amount: 12500, status: 'Paid' },
  { id: 'INV-1043', customer: 'Ravi Kumar', amount: 4800, status: 'Overdue' },
  { id: 'INV-1044', customer: 'Meera Iyer', amount: 23000, status: 'Pending' },
  { id: 'INV-1045', customer: 'Kabir Shah', amount: 950, status: 'Paid' },
];

const statusTone = { Paid: 'success', Pending: 'warning', Overdue: 'error' } as const;

const columns: TableColumn<Invoice>[] = [
  { key: 'id', header: 'Invoice', sortable: true },
  { key: 'customer', header: 'Customer', sortable: true, isRowHeader: true },
  {
    key: 'amount',
    header: 'Amount',
    align: 'end',
    sortable: true,
    cell: (row) => `₹${row.amount.toLocaleString('en-IN')}`,
  },
  {
    key: 'status',
    header: 'Status',
    cell: (row) => <Badge tone={statusTone[row.status]}>{row.status}</Badge>,
  },
];

function Playground() {
  const { toast } = useToast();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sort, setSort] = useState<TableSort>({ key: 'amount', direction: 'descending' });

  const sortedInvoices = useMemo(() => {
    const factor = sort.direction === 'ascending' ? 1 : -1;
    const key = sort.key as keyof Invoice;
    return [...invoices].sort((a, b) => (a[key] > b[key] ? factor : a[key] < b[key] ? -factor : 0));
  }, [sort]);

  const emailError =
    submitted && !/^\S+@\S+\.\S+$/.test(email) ? 'Enter an email address like name@example.com.' : undefined;

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }

  return (
    <main className="playground">
      <header className="playground__header">
        <div>
          <h1>Bandhan Design System</h1>
          <p>
            Playground for v{version}. See Storybook for the full component documentation.
          </p>
        </div>
        <Button variant="secondary" onClick={toggleTheme}>
          {theme === 'light' ? 'Dark theme' : 'Light theme'}
        </Button>
      </header>

      <Card as="section" heading="Button" headingLevel={2} description="Four variants, three sizes, icons and a loading state.">
        <div className="playground__row">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Delete</Button>
          <Button loading>Saving</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="playground__row">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </Card>

      <Card as="section" heading="Input" headingLevel={2} description="Labels, hints and errors are linked for screen readers.">
        <form
          className="playground__form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
            if (/^\S+@\S+\.\S+$/.test(email)) {
              toast({ title: 'Invite sent', description: `We emailed ${email}.`, tone: 'success' });
            }
          }}
        >
          <Input
            label="Email"
            type="email"
            required
            hint="We'll send the invite here."
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={emailError}
          />
          <Input label="Team" defaultValue="Design" disabled />
          <div className="playground__row">
            <Button type="submit">Send invite</Button>
          </div>
        </form>
      </Card>

      <Card as="section" heading="Badge" headingLevel={2} description="Five tones in subtle and solid styles.">
        <div className="playground__row">
          <Badge>Draft</Badge>
          <Badge tone="accent">New</Badge>
          <Badge tone="success">Paid</Badge>
          <Badge tone="warning">Pending</Badge>
          <Badge tone="error">Overdue</Badge>
        </div>
        <div className="playground__row">
          <Badge variant="solid">Draft</Badge>
          <Badge tone="accent" variant="solid">New</Badge>
          <Badge tone="success" variant="solid">Paid</Badge>
          <Badge tone="warning" variant="solid">Pending</Badge>
          <Badge tone="error" variant="solid">Overdue</Badge>
        </div>
      </Card>

      <Card
        as="section"
        heading="Table"
        headingLevel={2}
        description="Press a column header to sort."
        padding="sm"
      >
        <Table
          caption="Invoices"
          hideCaption
          columns={columns}
          rows={sortedInvoices}
          getRowKey={(row) => row.id}
          sort={sort}
          onSortChange={setSort}
        />
      </Card>

      <div className="playground__grid">
        <Card
          as="section"
          heading="Dialog"
          headingLevel={2}
          description="Traps focus, closes on Escape and returns focus."
          footer={<Button onClick={() => setDialogOpen(true)}>Open dialog</Button>}
        >
          Built on the native dialog element.
        </Card>

        <Card
          as="section"
          heading="Toast"
          headingLevel={2}
          description="Announced to screen readers; pauses on hover and focus."
          footer={
            <>
              <Button variant="secondary" onClick={() => toast({ title: 'Changes saved', tone: 'success' })}>
                Success
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  toast({
                    title: 'Message deleted',
                    action: { label: 'Undo', onClick: () => toast({ title: 'Message restored' }) },
                  })
                }
              >
                With action
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  toast({ title: 'Upload failed', description: 'Check your connection.', tone: 'error' })
                }
              >
                Error
              </Button>
            </>
          }
        >
          Wrap the app in ToastProvider, then call toast().
        </Card>
      </div>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Delete project?"
        description="This removes the project and its 24 files. You can't undo this."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setDialogOpen(false);
                toast({ title: 'Project deleted', tone: 'neutral' });
              }}
            >
              Delete
            </Button>
          </>
        }
      />
    </main>
  );
}
