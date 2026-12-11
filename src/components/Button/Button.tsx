import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary: the main action. secondary: other actions. ghost: low-emphasis actions. danger: destructive actions. */
  variant?: ButtonVariant;
  /** Matches Input heights: sm 32px, md 40px, lg 48px. */
  size?: ButtonSize;
  /** Shows a spinner and ignores clicks, but stays focusable so keyboard users don't lose their place. */
  loading?: boolean;
  /** Icon before the label. Decorative: hide it from screen readers (aria-hidden). */
  iconStart?: ReactNode;
  /** Icon after the label. Decorative: hide it from screen readers (aria-hidden). */
  iconEnd?: ReactNode;
  /** Stretches the button to the width of its container. */
  fullWidth?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * A button for actions. Use a link (<a>) instead when it navigates to another page.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  iconStart,
  iconEnd,
  fullWidth = false,
  type = 'button',
  className,
  children,
  onClick,
  ref,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      ref={ref}
      // Default to "button": a plain <button> inside a form would submit it.
      type={type}
      className={cx(
        'bds-button',
        `bds-button--${variant}`,
        `bds-button--${size}`,
        fullWidth && 'bds-button--full',
        className,
      )}
      aria-busy={loading || undefined}
      // aria-disabled instead of disabled: the button keeps focus while loading.
      aria-disabled={loading || rest['aria-disabled'] || undefined}
      onClick={loading ? undefined : onClick}
    >
      {loading ? (
        <span className="bds-spinner" aria-hidden="true" />
      ) : (
        iconStart && <span className="bds-button__icon">{iconStart}</span>
      )}
      {children}
      {iconEnd && !loading && <span className="bds-button__icon">{iconEnd}</span>}
    </button>
  );
}
