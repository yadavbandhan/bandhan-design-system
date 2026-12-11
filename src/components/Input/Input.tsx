import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../cx';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Visible label. Required: placeholder text is not a label. */
  label: ReactNode;
  /** Hides the label on screen but keeps it for screen readers. Use only when the purpose is obvious, e.g. a search box next to a search button. */
  hideLabel?: boolean;
  /** Help text under the label, e.g. the expected format. */
  hint?: ReactNode;
  /** Error message. When set, the field is marked invalid and the message is announced with it. */
  error?: ReactNode;
  /** Matches Button heights: sm 32px, md 40px, lg 48px. */
  size?: InputSize;
  /** Class for the wrapper around label, input and messages. */
  className?: string;
  ref?: Ref<HTMLInputElement>;
}

/**
 * A single-line text field with its label, hint and error message.
 * All extra props (type, name, value, onChange, required...) go to the <input>.
 */
export function Input({
  label,
  hideLabel = false,
  hint,
  error,
  size = 'md',
  className,
  id,
  required,
  disabled,
  ref,
  'aria-describedby': describedBy,
  ...rest
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const invalid = Boolean(error);

  return (
    <div
      className={cx(
        'bds-field',
        invalid && 'bds-field--invalid',
        disabled && 'bds-field--disabled',
        className,
      )}
    >
      <label
        htmlFor={inputId}
        className={cx('bds-field__label', hideLabel && 'bds-visually-hidden')}
      >
        {label}
        {required && (
          <span className="bds-field__required" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {hint && (
        <p id={hintId} className="bds-field__hint">
          {hint}
        </p>
      )}
      <input
        {...rest}
        ref={ref}
        id={inputId}
        required={required}
        disabled={disabled}
        className={cx('bds-input', `bds-input--${size}`)}
        aria-invalid={invalid || undefined}
        aria-describedby={[hintId, errorId, describedBy].filter(Boolean).join(' ') || undefined}
      />
      {error && (
        <p id={errorId} className="bds-field__error">
          {/* An icon as well as color, so the error doesn't rely on color alone. */}
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 4.5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="8" cy="11.25" r="1" fill="currentColor" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
