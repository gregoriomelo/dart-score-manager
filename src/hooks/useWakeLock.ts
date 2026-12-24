import { useEffect, useRef } from 'react';

/**
 * Keeps the device screen awake (e.g. on iPhone/iPad at the dartboard) while `enabled` is true.
 * Automatically re-acquires the lock when returning to a visible tab/app (required on iOS Safari).
 */
export const useWakeLock = (enabled: boolean): void => {
  const sentinelRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const wakeLock = typeof navigator !== 'undefined' ? navigator.wakeLock : undefined;
    if (!wakeLock || typeof wakeLock.request !== 'function') {
      return;
    }

    let cancelled = false;

    const releaseLock = async () => {
      const sentinel = sentinelRef.current;
      sentinelRef.current = null;
      if (sentinel) {
        try {
          await sentinel.release();
        } catch {
          // Ignore errors when releasing an already-released sentinel
        }
      }
    };

    const requestLock = async () => {
      if (cancelled || document.visibilityState !== 'visible') {
        return;
      }
      if (sentinelRef.current && !sentinelRef.current.released) {
        return;
      }
      try {
        const sentinel = await wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release().catch(() => {});
          return;
        }
        sentinelRef.current = sentinel;
      } catch {
        // Ignore wake lock failures (low battery, policy restrictions, unsupported browser)
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void requestLock();
      }
    };

    void requestLock();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void releaseLock();
    };
  }, [enabled]);
};
