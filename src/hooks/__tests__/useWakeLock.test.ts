import { renderHook, act } from '@testing-library/react';
import { vi } from 'vitest';
import { useWakeLock } from '../useWakeLock';

describe('useWakeLock', () => {
  const originalWakeLock = Object.getOwnPropertyDescriptor(navigator, 'wakeLock');
  const originalVisibility = Object.getOwnPropertyDescriptor(document, 'visibilityState');

  const setVisibility = (state: 'visible' | 'hidden') => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => state,
    });
  };

  afterEach(() => {
    if (originalWakeLock) {
      Object.defineProperty(navigator, 'wakeLock', originalWakeLock);
    } else {
      delete (navigator as unknown as { wakeLock?: unknown }).wakeLock;
    }
    if (originalVisibility) {
      Object.defineProperty(document, 'visibilityState', originalVisibility);
    }
  });

  it('acquires wake lock when enabled and releases it when disabled or unmounted', async () => {
    const release = vi.fn().mockResolvedValue(undefined);
    const sentinel = { released: false, release };
    const request = vi.fn().mockResolvedValue(sentinel);
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request },
    });
    setVisibility('visible');

    const { rerender, unmount } = renderHook(({ enabled }) => useWakeLock(enabled), {
      initialProps: { enabled: true },
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(request).toHaveBeenCalledWith('screen');

    rerender({ enabled: false });
    await act(async () => {
      await Promise.resolve();
    });
    expect(release).toHaveBeenCalledTimes(1);

    rerender({ enabled: true });
    await act(async () => {
      await Promise.resolve();
    });
    expect(request).toHaveBeenCalledTimes(2);

    unmount();
    await act(async () => {
      await Promise.resolve();
    });
    expect(release).toHaveBeenCalledTimes(2);
  });

  it('re-acquires wake lock when tab returns to visible', async () => {
    const release = vi.fn().mockResolvedValue(undefined);
    const sentinel = { released: false, release };
    const request = vi.fn().mockResolvedValue(sentinel);
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request },
    });
    setVisibility('visible');

    renderHook(() => useWakeLock(true));
    await act(async () => {
      await Promise.resolve();
    });
    expect(request).toHaveBeenCalledTimes(1);

    // Simulate OS releasing lock when backgrounded
    sentinel.released = true;
    setVisibility('hidden');
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(request).toHaveBeenCalledTimes(1);

    // Returning to foreground re-acquires lock
    setVisibility('visible');
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
      await Promise.resolve();
    });
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('fails gracefully when wakeLock API is unavailable or rejects', async () => {
    delete (navigator as unknown as { wakeLock?: unknown }).wakeLock;
    expect(() => renderHook(() => useWakeLock(true))).not.toThrow();

    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request: vi.fn().mockRejectedValue(new Error('denied')) },
    });
    setVisibility('visible');
    const { unmount } = renderHook(() => useWakeLock(true));
    await act(async () => {
      await Promise.resolve();
    });
    expect(() => unmount()).not.toThrow();
  });
});
