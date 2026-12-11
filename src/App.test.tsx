import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

// Smoke tests for the playground: every component renders and works together.
describe('App', () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
  });

  it('renders the playground heading and a section per component', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Bandhan Design System' })).toBeInTheDocument();
    for (const name of ['Button', 'Input', 'Badge', 'Table', 'Dialog', 'Toast']) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument();
    }
  });

  it('switches the theme on <html>', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Dark theme' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('sorts the invoice table', async () => {
    render(<App />);
    const table = screen.getByRole('table', { name: 'Invoices' });
    const firstCustomer = () => within(table).getAllByRole('rowheader')[0];
    expect(firstCustomer()).toHaveTextContent('Meera Iyer'); // highest amount first
    await userEvent.click(within(table).getByRole('button', { name: 'Amount' }));
    expect(firstCustomer()).toHaveTextContent('Kabir Shah'); // now lowest first
  });

  it('shows an error for an invalid email, then a toast once it is fixed', async () => {
    const user = userEvent.setup();
    render(<App />);
    const email = screen.getByRole('textbox', { name: 'Email' });
    await user.click(screen.getByRole('button', { name: 'Send invite' }));
    expect(email).toBeInvalid();
    await user.type(email, 'asha@example.com');
    await user.click(screen.getByRole('button', { name: 'Send invite' }));
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent('Invite sent');
  });

  it('opens and cancels the dialog', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Open dialog' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete project?' });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
