import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { Card } from './Card';

describe('Card', () => {
  it('renders its content inside a div by default', () => {
    render(<Card data-testid="card">Monthly report</Card>);
    const card = screen.getByTestId('card');
    expect(card.tagName).toBe('DIV');
    expect(card).toHaveTextContent('Monthly report');
    expect(card).toHaveClass('bds-card', 'bds-card--pad-md', 'bds-card--elevation-1');
  });

  it('renders the heading at level 3 by default', () => {
    render(<Card heading="Billing">Content</Card>);
    expect(screen.getByRole('heading', { level: 3, name: 'Billing' })).toBeInTheDocument();
  });

  it('uses the heading level given, to fit the page outline', () => {
    render(
      <Card heading="Billing" headingLevel={2}>
        Content
      </Card>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Billing' })).toBeInTheDocument();
  });

  it('names a section card by its heading, making it a landmark', () => {
    render(
      <Card as="section" heading="Team members">
        Content
      </Card>,
    );
    expect(screen.getByRole('region', { name: 'Team members' })).toBeInTheDocument();
  });

  it('names an article card by its heading', () => {
    render(
      <Card as="article" heading="Release notes">
        Content
      </Card>,
    );
    expect(screen.getByRole('article', { name: 'Release notes' })).toBeInTheDocument();
  });

  it('keeps an explicit aria-label instead of the heading', () => {
    render(
      <Card as="section" heading="Plan" aria-label="Current plan">
        Content
      </Card>,
    );
    expect(screen.getByRole('region', { name: 'Current plan' })).toBeInTheDocument();
  });

  it('does not label a plain div card', () => {
    render(
      <Card heading="Plan" data-testid="card">
        Content
      </Card>,
    );
    expect(screen.getByTestId('card')).not.toHaveAttribute('aria-labelledby');
  });

  it('renders description, actions and footer in their places', () => {
    render(
      <Card
        heading="Invite"
        description="Add people to this workspace."
        actions={<button type="button">Settings</button>}
        footer={<button type="button">Send</button>}
      >
        Body
      </Card>,
    );
    expect(screen.getByText('Add people to this workspace.')).toHaveClass('bds-card__description');
    expect(screen.getByRole('button', { name: 'Settings' }).parentElement).toHaveClass(
      'bds-card__actions',
    );
    expect(screen.getByRole('button', { name: 'Send' }).parentElement).toHaveClass(
      'bds-card__footer',
    );
    expect(screen.getByText('Body')).toHaveClass('bds-card__body');
  });

  it('leaves out empty parts', () => {
    render(<Card data-testid="card" />);
    const card = screen.getByTestId('card');
    expect(card).toBeEmptyDOMElement();
  });

  it('applies padding and elevation', () => {
    render(
      <Card data-testid="card" padding="lg" elevation={0}>
        Content
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveClass('bds-card--pad-lg', 'bds-card--elevation-0');
  });

  it('gives each card its own heading id', () => {
    render(
      <>
        <Card as="section" heading="One">
          A
        </Card>
        <Card as="section" heading="Two">
          B
        </Card>
      </>,
    );
    expect(screen.getByRole('region', { name: 'One' })).toHaveTextContent('A');
    expect(screen.getByRole('region', { name: 'Two' })).toHaveTextContent('B');
  });

  it('passes through native props, class names and the ref', () => {
    const ref = createRef<HTMLElement>();
    render(
      <Card ref={ref} className="extra" id="plan-card">
        Content
      </Card>,
    );
    const card = document.getElementById('plan-card');
    expect(card).toHaveClass('bds-card', 'extra');
    expect(ref.current).toBe(card);
  });
});
