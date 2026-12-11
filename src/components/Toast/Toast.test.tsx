import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { ToastProvider } from './ToastProvider';
import { useToast } from './useToast';
import type { ToastContextValue } from './toast-context';
import type { ToastProviderProps } from './ToastProvider';

// These tests use fake timers to check timing without waiting. user-event
// waits on real timers internally and hangs under Vitest's fake timers, so
// clicks and focus changes are fired directly with fireEvent and act().

/** Renders a provider and hands back the toast API for the test to call. */
function setup(props: Partial<ToastProviderProps> = {}) {
  let api!: ToastContextValue;
  function Grab() {
    api = useToast();
    return null;
  }
  render(
    <ToastProvider {...props}>
      <Grab />
      <button type="button">Elsewhere</button>
    </ToastProvider>,
  );
  const show = (...args: Parameters<ToastContextValue['toast']>) => {
    let id = '';
    act(() => {
      id = api.toast(...args);
    });
    return id;
  };
  return { api, show };
}

const region = () => screen.getByRole('region', { name: 'Notifications' });
const items = () => within(region()).queryAllByRole('listitem');

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps an empty, named live region on the page before any toast', () => {
    setup();
    expect(region()).toBeInTheDocument();
    expect(within(region()).getByRole('list')).toHaveAttribute('aria-live', 'polite');
    expect(items()).toHaveLength(0);
  });

  it('shows a toast with its title and description inside the live region', () => {
    const { show } = setup();
    show({ title: 'Changes saved', description: 'Your profile is up to date.' });
    const [toast] = items();
    expect(toast).toHaveTextContent('Changes saved');
    expect(toast).toHaveTextContent('Your profile is up to date.');
  });

  it('closes by itself after 5 seconds by default', () => {
    const { show } = setup();
    show({ title: 'Saved' });
    act(() => vi.advanceTimersByTime(4999));
    expect(items()).toHaveLength(1);
    act(() => vi.advanceTimersByTime(1));
    expect(items()).toHaveLength(0);
  });

  it('uses the provider duration and each toast duration', () => {
    const { show } = setup({ duration: 2000 });
    show({ title: 'Provider default' });
    show({ title: 'Own duration', duration: 8000 });
    act(() => vi.advanceTimersByTime(2000));
    expect(items().map((li) => li.textContent)).toEqual([expect.stringContaining('Own duration')]);
    act(() => vi.advanceTimersByTime(6000));
    expect(items()).toHaveLength(0);
  });

  it('stays until dismissed when duration is null', () => {
    const { show } = setup();
    show({ title: 'Upload failed', tone: 'error', duration: null });
    act(() => vi.advanceTimersByTime(60_000));
    expect(items()).toHaveLength(1);
  });

  it('closes from its dismiss button', () => {
    const { show } = setup();
    show({ title: 'Saved' });
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(items()).toHaveLength(0);
  });

  it('closes by id with dismiss()', () => {
    const { api, show } = setup();
    const id = show({ title: 'Syncing…', duration: null });
    act(() => api.dismiss(id));
    expect(items()).toHaveLength(0);
  });

  describe('with an action', () => {
    it('runs the action and closes', () => {
      const onUndo = vi.fn();
      const { show } = setup();
      show({ title: 'Message deleted', action: { label: 'Undo', onClick: onUndo } });
      fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
      expect(onUndo).toHaveBeenCalledTimes(1);
      expect(items()).toHaveLength(0);
    });

    it('does not close by itself, so the action is never missed', () => {
      const { show } = setup();
      show({ title: 'Message deleted', action: { label: 'Undo', onClick: () => {} } });
      act(() => vi.advanceTimersByTime(60_000));
      expect(items()).toHaveLength(1);
    });
  });

  it('shows at most `max` toasts, closing the oldest first', () => {
    const { show } = setup({ max: 2 });
    show({ title: 'First', duration: null });
    show({ title: 'Second', duration: null });
    show({ title: 'Third', duration: null });
    expect(items().map((li) => li.querySelector('.bds-toast__title')?.textContent)).toEqual([
      'Second',
      'Third',
    ]);
  });

  describe('pausing', () => {
    it('pauses while the pointer is over the toasts, then finishes the remaining time', () => {
      const { show } = setup();
      show({ title: 'Saved' });
      act(() => vi.advanceTimersByTime(3000));
      fireEvent.pointerEnter(region());
      act(() => vi.advanceTimersByTime(30_000));
      expect(items()).toHaveLength(1);
      fireEvent.pointerLeave(region());
      act(() => vi.advanceTimersByTime(1999));
      expect(items()).toHaveLength(1);
      act(() => vi.advanceTimersByTime(1));
      expect(items()).toHaveLength(0);
    });

    it('pauses while keyboard focus is inside the toasts', () => {
      const { show } = setup();
      show({ title: 'Saved' });
      const dismiss = screen.getByRole('button', { name: 'Dismiss notification' });
      act(() => dismiss.focus());
      expect(dismiss).toHaveFocus();
      act(() => vi.advanceTimersByTime(30_000));
      expect(items()).toHaveLength(1);
      // Focus moves out of the region, so the timer runs again.
      act(() => screen.getByRole('button', { name: 'Elsewhere' }).focus());
      act(() => vi.advanceTimersByTime(5000));
      expect(items()).toHaveLength(0);
    });
  });

  it('applies the tone and hides its icon from screen readers', () => {
    const { show } = setup();
    show({ title: 'Payment failed', tone: 'error' });
    const [toast] = items();
    expect(toast).toHaveClass('bds-toast', 'bds-toast--error');
    expect(toast.querySelector('.bds-toast__icon')).toHaveAttribute('aria-hidden', 'true');
  });

  it('lets the region and dismiss labels be translated', () => {
    let api!: ToastContextValue;
    function Grab() {
      api = useToast();
      return null;
    }
    render(
      <ToastProvider label="Benachrichtigungen" dismissLabel="Schließen">
        <Grab />
      </ToastProvider>,
    );
    act(() => {
      api.toast({ title: 'Gespeichert' });
    });
    expect(screen.getByRole('region', { name: 'Benachrichtigungen' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument();
  });

  it('explains the fix when useToast is used outside a provider', () => {
    function Orphan() {
      useToast();
      return null;
    }
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Orphan />)).toThrow('useToast must be used inside a <ToastProvider>.');
    spy.mockRestore();
  });
});
