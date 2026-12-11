import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FocusEvent, ReactNode } from 'react';
import { Button } from '../Button';
import { cx } from '../cx';
import { ToastContext } from './toast-context';
import type { ToastContextValue, ToastOptions, ToastTone } from './toast-context';

interface ToastRecord extends ToastOptions {
  id: string;
  tone: ToastTone;
  duration: number | null;
}

export interface ToastProviderProps {
  children: ReactNode;
  /** Default time on screen in milliseconds. Default 5000. */
  duration?: number;
  /** Most toasts shown at once; the oldest closes first. Default 3. */
  max?: number;
  /** Name of the notifications region for screen readers. Default "Notifications". */
  label?: string;
  /** Accessible name of each toast's close button. Default "Dismiss notification". */
  dismissLabel?: string;
}

const icons: Record<ToastTone, ReactNode> = {
  neutral: <path d="M8 7.25v4M8 4.75v.01" strokeLinecap="round" />,
  success: <path d="m5.25 8.25 1.75 1.75 3.75-4" strokeLinecap="round" strokeLinejoin="round" />,
  warning: <path d="M8 4.75v3.5M8 11.25v.01" strokeLinecap="round" />,
  error: <path d="m5.75 5.75 4.5 4.5m0-4.5-4.5 4.5" strokeLinecap="round" />,
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  return (
    <svg
      className="bds-toast__icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="6.75" />
      {icons[tone]}
    </svg>
  );
}

interface ToastItemProps {
  toast: ToastRecord;
  paused: boolean;
  dismissLabel: string;
  onDismiss: (id: string) => void;
}

function ToastItem({ toast, paused, dismissLabel, onDismiss }: ToastItemProps) {
  // Time left survives pauses: each pause stores what is left of the timer.
  const remaining = useRef(toast.duration);

  useEffect(() => {
    if (remaining.current === null || paused) return;
    const startedAt = Date.now();
    const timer = setTimeout(() => onDismiss(toast.id), remaining.current);
    return () => {
      clearTimeout(timer);
      if (remaining.current !== null) {
        remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt));
      }
    };
  }, [paused, toast.id, onDismiss]);

  return (
    <li className={cx('bds-toast', `bds-toast--${toast.tone}`)}>
      <ToastIcon tone={toast.tone} />
      <div className="bds-toast__content">
        <p className="bds-toast__title">{toast.title}</p>
        {toast.description && <p className="bds-toast__description">{toast.description}</p>}
        {toast.action && (
          <Button
            variant="secondary"
            size="sm"
            className="bds-toast__action"
            onClick={() => {
              toast.action?.onClick();
              onDismiss(toast.id);
            }}
          >
            {toast.action.label}
          </Button>
        )}
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="bds-toast__close"
        aria-label={dismissLabel}
        onClick={() => onDismiss(toast.id)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </Button>
    </li>
  );
}

/**
 * Wrap your app in this once, then call `useToast()` to show toasts.
 * Toasts appear at the bottom right and are announced to screen readers.
 */
export function ToastProvider({
  children,
  duration = 5000,
  max = 3,
  label = 'Notifications',
  dismissLabel = 'Dismiss notification',
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const nextId = useRef(0);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      nextId.current += 1;
      const id = `bds-toast-${nextId.current}`;
      const record: ToastRecord = {
        ...options,
        id,
        tone: options.tone ?? 'neutral',
        duration: options.duration !== undefined ? options.duration : options.action ? null : duration,
      };
      setToasts((current) => [...current, record].slice(-max));
      return id;
    },
    [duration, max],
  );

  const value = useMemo<ToastContextValue>(() => ({ toast, dismiss }), [toast, dismiss]);

  // Leaving the region with Tab ends the pause; moving between its buttons doesn't.
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
  };

  return (
    <ToastContext value={value}>
      {children}
      {/* Always on the page, so screen readers already watch it when a toast
          arrives; toasts added to it are announced politely. Hovering or
          focusing it pauses every timer (WCAG 2.2.1). The pointer handlers
          only pause timers, not an action, and focus does the same for
          keyboard users, so no key handler is needed. */}
      {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-element-interactions */}
      <section
        className="bds-toaster"
        aria-label={label}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={handleBlur}
      >
        <ol className="bds-toaster__list" aria-live="polite" aria-relevant="additions text">
          {toasts.map((t) => (
            <ToastItem
              key={t.id}
              toast={t}
              paused={hovered || focused}
              dismissLabel={dismissLabel}
              onDismiss={dismiss}
            />
          ))}
        </ol>
      </section>
    </ToastContext>
  );
}
