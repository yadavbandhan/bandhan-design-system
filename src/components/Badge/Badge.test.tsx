import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';
import type { BadgeTone, BadgeVariant } from './Badge';

describe('Badge', () => {
  it('renders its text', () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('defaults to a neutral, subtle badge', () => {
    render(<Badge>Draft</Badge>);
    expect(screen.getByText('Draft')).toHaveClass('bds-badge', 'bds-badge--neutral', 'bds-badge--subtle');
  });

  const tones: BadgeTone[] = ['neutral', 'accent', 'success', 'warning', 'error'];
  const variants: BadgeVariant[] = ['subtle', 'solid'];

  it.each(tones.flatMap((tone) => variants.map((variant) => [tone, variant] as const)))(
    'applies the %s tone in the %s style',
    (tone, variant) => {
      render(
        <Badge tone={tone} variant={variant}>
          Label
        </Badge>,
      );
      expect(screen.getByText('Label')).toHaveClass(`bds-badge--${tone}`, `bds-badge--${variant}`);
    },
  );

  it('is not interactive or focusable', () => {
    render(<Badge tone="success">Paid</Badge>);
    const badge = screen.getByText('Paid');
    expect(badge.tagName).toBe('SPAN');
    expect(badge).not.toHaveAttribute('tabindex');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('passes through native props, class names and the ref', () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Badge ref={ref} className="extra" title="3 unread messages">
        3
      </Badge>,
    );
    const badge = screen.getByTitle('3 unread messages');
    expect(badge).toHaveClass('bds-badge', 'extra');
    expect(ref.current).toBe(badge);
  });
});
