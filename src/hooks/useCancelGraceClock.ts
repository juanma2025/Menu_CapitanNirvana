import { useEffect, useState } from 'react';
import type { Reservation } from '../types';
import { getCancelGraceRemainingMs } from '../utils/formatters';

/**
 * Provides a live millisecond timestamp ONLY while at least one cancelled
 * reservation is still inside its 20-second reactivation grace window.
 * Automatically stops ticking once all cancelled items expire or are reactivated.
 */
export function useCancelGraceClock(reservations: Reservation[]): number {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const hasActiveGraceWindow = reservations.some(
    (r) => getCancelGraceRemainingMs(r, nowMs) > 0
  );

  useEffect(() => {
    if (!hasActiveGraceWindow) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => window.clearInterval(id);
  }, [hasActiveGraceWindow]);

  return nowMs;
}
