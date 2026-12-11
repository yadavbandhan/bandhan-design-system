// The same small data set is used on both sides of the comparison
// (demo/without.html has its own copy, since it uses no build step).
export type InvoiceStatus = 'paid' | 'due' | 'overdue' | 'draft';

export interface DemoInvoice {
  id: string;
  client: string;
  amount: number;
  status: InvoiceStatus;
}

export const demoInvoices: DemoInvoice[] = [
  { id: 'INV-1042', client: 'Lotus Bakery', amount: 12500, status: 'paid' },
  { id: 'INV-1043', client: 'Riverbend Clinic', amount: 48200, status: 'due' },
  { id: 'INV-1044', client: 'Kite & Co.', amount: 7800, status: 'overdue' },
  { id: 'INV-1045', client: 'Morning Press', amount: 23000, status: 'draft' },
  { id: 'INV-1046', client: 'Blue Fern Studio', amount: 15650, status: 'paid' },
];

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatAmount(amount: number): string {
  return money.format(amount);
}
