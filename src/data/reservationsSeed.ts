import type { Reservation } from '../types';

/**
 * Legacy demo reservations from early development builds.
 * Used once to clean stale demo entries from existing browsers' localStorage
 * without deleting real reservations created by users.
 */
export const LEGACY_DEMO_RESERVATION_SIGNATURES: Readonly<Record<string, string>> = {
  'CN-2041': 'Andrés Vallejo',
  'CN-2042': 'Sofía Benavides',
  'CN-2043': 'Carlos Santander',
  'CN-2044': 'Valentina Eraso',
};

/**
 * New visitors always start with 0 reservations.
 */
export function buildReservationsSeed(): Reservation[] {
  return [];
}
