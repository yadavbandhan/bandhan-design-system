import { render, screen } from '@testing-library/react';
import {
  ColorScale,
  ContrastTable,
  FontWeights,
  RadiusScale,
  SemanticColors,
  ShadowScale,
  SpacingScale,
  SupportingTokens,
  TypeScale,
} from './FoundationBlocks';

// The Foundations pages only work if these render. Values come from the token files.
describe('Foundation blocks', () => {
  it('show the accent scale with the brand step marked and its hex value', () => {
    render(<ColorScale scale="accent" brandStep={600} />);
    expect(screen.getByText('600 · brand')).toBeInTheDocument();
    expect(screen.getByText('#3656e2')).toBeInTheDocument();
  });

  it('show each semantic token in both themes with the primitive it points to', () => {
    render(<SemanticColors tokens={[{ token: 'color-accent', use: 'Primary buttons' }]} />);
    expect(screen.getByRole('rowheader', { name: '--color-accent' })).toBeInTheDocument();
    expect(screen.getByText('accent-600')).toBeInTheDocument(); // light
    expect(screen.getByText('accent-400')).toBeInTheDocument(); // dark
  });

  it('list every contrast pair as passing in both themes', () => {
    render(<ContrastTable />);
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows.length).toBeGreaterThan(30);
    expect(screen.queryByText(/FAIL/)).not.toBeInTheDocument();
  });

  it('render the type, weight, spacing, radius, shadow and supporting scales', () => {
    render(
      <>
        <TypeScale />
        <FontWeights />
        <SpacingScale />
        <RadiusScale />
        <ShadowScale />
        <SupportingTokens />
      </>,
    );
    expect(screen.getByText('16px / 24px')).toBeInTheDocument(); // body size
    expect(screen.getByText('--font-weight-semibold')).toBeInTheDocument();
    expect(screen.getByText('--space-4')).toBeInTheDocument();
    expect(screen.getByText('--radius-xl')).toBeInTheDocument();
    expect(screen.getAllByText('--shadow-3')).toHaveLength(2); // light and dark
    expect(screen.getByRole('row', { name: /--size-control-md/ })).toHaveTextContent('40px');
  });
});
