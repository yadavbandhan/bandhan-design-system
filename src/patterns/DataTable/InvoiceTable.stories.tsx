import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { InvoiceTable } from './InvoiceTable';
import { createInvoiceApi } from './invoices';

type ApiOptions = Parameters<typeof createInvoiceApi>[0];

/** Creates the pretend API once per story, so retries count across attempts. */
function Demo({ api, pageSize }: { api: ApiOptions; pageSize?: number }) {
  const [loadInvoices] = useState(() => createInvoiceApi(api));
  return <InvoiceTable loadInvoices={loadInvoices} pageSize={pageSize} />;
}

const meta = {
  title: 'Patterns/Data table',
  component: Demo,
  parameters: { layout: 'padded' },
  args: { api: { delay: 600 }, pageSize: 10 },
  argTypes: {
    api: { control: false },
    pageSize: { control: { type: 'number', min: 5, max: 25, step: 5 } },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Search, filter by status, sort by any column and page through 48 invoices. */
export const Interactive: Story = {};

/** Placeholder rows hold the layout while the first page loads. */
export const Loading: Story = {
  args: { api: { never: true } },
};

/** The first request fails. "Try again" loads the data and moves focus to the heading. */
export const ErrorThenRetry: Story = {
  name: 'Error, then retry',
  args: { api: { failures: 1, delay: 600 } },
};

/** Every request fails: focus stays on "Try again", so keyboard users can retry at once. */
export const AlwaysFails: Story = {
  args: { api: { failures: Infinity, delay: 400 } },
};

/** A brand-new account with no invoices: say what will appear here, not just "No results". */
export const Empty: Story = {
  args: { api: { data: [], delay: 400 } },
};
