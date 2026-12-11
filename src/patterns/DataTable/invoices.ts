/** Sample data for the data table pattern. Not part of the npm package. */
export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';

export interface Invoice {
  id: string;
  customer: string;
  issued: string; // ISO date, e.g. 2026-11-02
  amount: number; // in rupees
  status: InvoiceStatus;
}

const customers = [
  'Asha Verma', 'Ravi Kumar', 'Meera Iyer', 'Kabir Shah', 'Nisha Rao', 'Arjun Mehta',
  'Priya Nair', 'Dev Malhotra', 'Sara Thomas', 'Rohan Gupta', 'Isha Kapoor', 'Vikram Singh',
];
const statuses: InvoiceStatus[] = ['Paid', 'Paid', 'Pending', 'Paid', 'Overdue', 'Pending'];

/** 48 invoices, the same every time, so stories and tests are predictable. */
export const sampleInvoices: Invoice[] = Array.from({ length: 48 }, (_, i) => {
  const day = new Date(Date.UTC(2026, 7, 1 + i * 3));
  return {
    id: `INV-${1001 + i}`,
    customer: customers[(i * 5) % customers.length],
    issued: day.toISOString().slice(0, 10),
    amount: 500 + ((i * 7919) % 24500),
    status: statuses[i % statuses.length],
  };
});

interface FakeApiOptions {
  data?: Invoice[];
  /** Milliseconds before the request settles. */
  delay?: number;
  /** How many requests fail before one succeeds; Infinity always fails. */
  failures?: number;
  /** Never settles: for showing the loading state. */
  never?: boolean;
}

/** A pretend API, so the pattern can show loading, error and retry. */
export function createInvoiceApi({
  data = sampleInvoices,
  delay = 600,
  failures = 0,
  never = false,
}: FakeApiOptions = {}): () => Promise<Invoice[]> {
  let failuresLeft = failures;
  return () =>
    new Promise((resolve, reject) => {
      if (never) return;
      setTimeout(() => {
        if (failuresLeft > 0) {
          failuresLeft -= 1;
          reject(new Error('Network error'));
        } else {
          resolve(data);
        }
      }, delay);
    });
}
