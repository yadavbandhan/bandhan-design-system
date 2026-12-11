import { useEffect, useId, useRef } from 'react';
import type { ReactNode, RefObject } from 'react';
import { Button } from '../Button';
import { cx } from '../cx';

export type DialogSize = 'sm' | 'md' | 'lg';

export interface DialogProps {
  /** Whether the dialog is shown. */
  open: boolean;
  /** Called when the user asks to close: Escape, the close button or a backdrop click. Set `open` to false here. */
  onClose: () => void;
  /** Heading that names the dialog. Required. */
  title: ReactNode;
  /** Short text under the title, read out when the dialog opens. */
  description?: ReactNode;
  children?: ReactNode;
  /** Actions at the bottom, such as Cancel and Confirm buttons. */
  footer?: ReactNode;
  /** Width: sm 24rem, md 32rem (default), lg 48rem. */
  size?: DialogSize;
  /** Close when clicking outside the dialog. Turn off for forms that would lose input. Default true. */
  closeOnBackdropClick?: boolean;
  /**
   * Element to focus when the dialog opens. By default the browser focuses the
   * first focusable element, which is the close button. Point this at the
   * first field of a form, or at the least destructive button.
   */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Accessible name of the close button. Default "Close". */
  closeLabel?: string;
  className?: string;
}

/**
 * A modal dialog, built on the native <dialog> element: it traps focus,
 * closes on Escape and hides the rest of the page from screen readers.
 * Focus moves into the dialog (see `initialFocusRef`) and returns to where
 * it was when the dialog closes.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  closeOnBackdropClick = true,
  initialFocusRef,
  closeLabel = 'Close',
  className,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  // Keep the latest values for event listeners without re-attaching them.
  const latest = useRef({ open, onClose, closeOnBackdropClick });
  useEffect(() => {
    latest.current = { open, onClose, closeOnBackdropClick };
  });

  // Open and close the native dialog to match the `open` prop.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      const previouslyFocused = document.activeElement;
      dialog.showModal();
      initialFocusRef?.current?.focus();
      return () => {
        if (dialog.open) dialog.close();
        // Return focus to where the user was, e.g. the button that opened it.
        if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
          previouslyFocused.focus();
        }
      };
    }
  }, [open, initialFocusRef]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // The browser closes the dialog itself on Escape; tell the parent so its
    // state matches. Ignored when the parent closed it by setting open={false}.
    const handleClose = () => {
      if (latest.current.open) latest.current.onClose();
    };

    // A click whose press and release both land on the <dialog> element itself
    // (not its content) is a click on the backdrop. Checking the press too
    // stops a text selection dragged out of the dialog from closing it.
    let pressedOnBackdrop = false;
    const handlePointerDown = (event: PointerEvent) => {
      pressedOnBackdrop = event.target === dialog;
    };
    const handleClick = (event: MouseEvent) => {
      if (pressedOnBackdrop && event.target === dialog && latest.current.closeOnBackdropClick) {
        latest.current.onClose();
      }
      pressedOnBackdrop = false;
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('click', handleClick);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={cx('bds-dialog', `bds-dialog--${size}`, className)}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
    >
      <div className="bds-dialog__panel">
        <div className="bds-dialog__header">
          <div className="bds-dialog__titles">
            <h2 id={titleId} className="bds-dialog__title">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="bds-dialog__description">
                {description}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="bds-dialog__close"
            aria-label={closeLabel}
            onClick={onClose}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </Button>
        </div>
        {children !== undefined && children !== null && (
          <div className="bds-dialog__body">{children}</div>
        )}
        {footer && <div className="bds-dialog__footer">{footer}</div>}
      </div>
    </dialog>
  );
}
