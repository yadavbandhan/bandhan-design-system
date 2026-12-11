// jsdom has <dialog> but not showModal() or close(). This stand-in copies the
// browser behavior the Dialog component relies on: the open attribute,
// focusing the first focusable element, Escape firing a cancelable "cancel"
// then closing, and a "close" event fired a moment later, as browsers do.
// Real focus trapping and inertness are browser features and are not simulated.
const FOCUSABLE =
  '[autofocus], button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  const escapeHandlers = new WeakMap<HTMLDialogElement, (event: KeyboardEvent) => void>();

  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    if (this.open) return;
    this.setAttribute('open', '');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const cancel = new Event('cancel', { cancelable: true });
      if (this.dispatchEvent(cancel)) this.close();
    };
    escapeHandlers.set(this, onKeyDown);
    this.ownerDocument.addEventListener('keydown', onKeyDown);
    const target =
      this.querySelector<HTMLElement>('[autofocus]') ?? this.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
  };

  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement, returnValue?: string) {
    if (!this.open) return;
    if (returnValue !== undefined) this.returnValue = returnValue;
    this.removeAttribute('open');
    const onKeyDown = escapeHandlers.get(this);
    if (onKeyDown) this.ownerDocument.removeEventListener('keydown', onKeyDown);
    // Browsers fire "close" in a later task, not during close(). Match that.
    setTimeout(() => this.dispatchEvent(new Event('close')), 0);
  };
}
