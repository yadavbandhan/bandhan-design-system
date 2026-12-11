import { createContext } from 'react';
import type { ReactNode } from 'react';

export type ToastTone = 'neutral' | 'success' | 'warning' | 'error';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  /** Short message, such as "Changes saved". */
  title: ReactNode;
  /** Optional detail under the title. */
  description?: ReactNode;
  /** Sets the icon and its color. The title should say the outcome too. */
  tone?: ToastTone;
  /**
   * Milliseconds before it closes by itself, or null to stay until dismissed.
   * Defaults to the provider's duration, or null when there is an action,
   * so nobody misses a button that disappears on its own.
   */
  duration?: number | null;
  /** One button, such as Undo. Pressing it also dismisses the toast. */
  action?: ToastAction;
}

export interface ToastContextValue {
  /** Shows a toast and returns its id. */
  toast: (options: ToastOptions) => string;
  /** Closes a toast by id. */
  dismiss: (id: string) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);
