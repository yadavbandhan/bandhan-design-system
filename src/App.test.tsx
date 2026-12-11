import { render, screen } from '@testing-library/react';
import { App } from './App';

// Smoke test: proves the test setup (Vitest + jsdom + Testing Library) works.
describe('App', () => {
  it('renders the playground heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Bandhan Design System' })).toBeInTheDocument();
  });
});
