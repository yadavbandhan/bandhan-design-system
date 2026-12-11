import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './Input';

describe('Input', () => {
  it('is labelled by its visible label', () => {
    render(<Input label="Email" />);
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(screen.getByText('Email')).toBeVisible();
    expect(input).toHaveClass('bds-input', 'bds-input--md');
  });

  it('keeps the accessible name when the label is visually hidden', () => {
    render(<Input label="Search" hideLabel type="search" />);
    expect(screen.getByRole('searchbox', { name: 'Search' })).toBeInTheDocument();
    expect(screen.getByText('Search')).toHaveClass('bds-visually-hidden');
  });

  it('describes the input with its hint', () => {
    render(<Input label="Username" hint="Letters and numbers only." />);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Letters and numbers only.');
  });

  it('marks the input invalid and announces the error with it', () => {
    render(<Input label="Email" hint="We never share it." error="Enter a valid email address." />);
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toBeInvalid();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('We never share it. Enter a valid email address.');
  });

  it('is not marked invalid without an error', () => {
    render(<Input label="Email" />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });

  it('keeps any aria-describedby passed in', () => {
    render(
      <>
        <p id="extra">Shown on your profile.</p>
        <Input label="Name" hint="Your full name." aria-describedby="extra" />
      </>,
    );
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
      'Your full name. Shown on your profile.',
    );
  });

  it('marks required fields natively and shows a decorative asterisk', () => {
    render(<Input label="Email" required />);
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeRequired();
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  });

  it('accepts typing and calls onChange', async () => {
    const onChange = vi.fn();
    render(<Input label="City" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'Pune');
    expect(screen.getByRole('textbox')).toHaveValue('Pune');
    expect(onChange).toHaveBeenCalledTimes(4);
  });

  it('can be reached with Tab', async () => {
    const user = userEvent.setup();
    render(<Input label="City" />);
    await user.tab();
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('cannot be edited when disabled', async () => {
    render(<Input label="City" disabled defaultValue="Pune" />);
    const input = screen.getByRole('textbox');
    expect(input).toBeDisabled();
    await userEvent.type(input, 'x');
    expect(input).toHaveValue('Pune');
  });

  it('uses a given id and passes native props and the ref to the input', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Input
        ref={ref}
        id="email"
        label="Email"
        type="email"
        name="email"
        size="lg"
        hint="Work address."
        className="wrapper"
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAttribute('id', 'email');
    expect(input).toHaveAttribute('aria-describedby', 'email-hint');
    expect(input).toHaveAttribute('name', 'email');
    expect(input).toHaveClass('bds-input--lg');
    expect(input.closest('.bds-field')).toHaveClass('wrapper');
    expect(ref.current).toBe(input);
  });

  it('gives each field its own ids', () => {
    render(
      <>
        <Input label="First" hint="One" />
        <Input label="Second" hint="Two" />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'First' })).toHaveAccessibleDescription('One');
    expect(screen.getByRole('textbox', { name: 'Second' })).toHaveAccessibleDescription('Two');
  });
});
