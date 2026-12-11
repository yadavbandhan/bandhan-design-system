import type { HTMLAttributes, Ref } from 'react';
import { cx } from '../cx';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'error';
export type BadgeVariant = 'subtle' | 'solid';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** The meaning. The text must say it too: color alone is not enough. */
  tone?: BadgeTone;
  /** subtle: tinted, for most uses. solid: strong, for the one status that matters most. */
  variant?: BadgeVariant;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * A short, non-interactive label for a status or count, such as "Active" or "3 new".
 */
export function Badge({ tone = 'neutral', variant = 'subtle', className, ref, ...rest }: BadgeProps) {
  return (
    <span
      {...rest}
      ref={ref}
      className={cx('bds-badge', `bds-badge--${tone}`, `bds-badge--${variant}`, className)}
    />
  );
}
