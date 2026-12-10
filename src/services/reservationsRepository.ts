import {
  buildReservationsSeed,
  LEGACY_DEMO_RESERVATION_SIGNATURES,
} from '../data/reservationsSeed';
import type { Reservation, ReservationStatus } from '../types';
import { generateReservationCode } from '../utils/formatters';

const STORAGE_KEY = 'cn_reservations_v2';

function isLegacyDemoReservation(res: Reservation): boolean {
  return LEGACY_DEMO_RESERVATION_SIGNATURES[res.code] === res.name;
}

function readReservations(): Reservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Reservation[];
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter((r) => !isLegacyDemoReservation(r));
        if (cleaned.length !== parsed.length) {
          writeReservations(cleaned);
        }
        return cleaned;
      }
    }
  } catch {
    // ignore storage errors
  }
  return buildReservationsSeed();
}

function writeReservations(list: Reservation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export interface CreateReservationInput {
  date: string;
  time: string;
  guests: number;
  zone: string;
  occasion: string;
  name: string;
  phone: string;
  notes: string;
  status?: ReservationStatus;
}

export interface ReservationsRepository {
  getAll(): Promise<Reservation[]>;
  create(input: CreateReservationInput): Promise<{ reservation: Reservation; all: Reservation[] }>;
  updateStatus(code: string, status: ReservationStatus): Promise<Reservation[]>;
  updateReservation(reservation: Reservation): Promise<Reservation[]>;
  deleteReservation(code: string): Promise<Reservation[]>;
  replaceAll(reservations: Reservation[]): Promise<Reservation[]>;
  resetDefaults(): Promise<Reservation[]>;
}

export const reservationsRepository: ReservationsRepository = {
  async getAll() {
    return readReservations();
  },

  async create(input) {
    const current = readReservations();
    let code = generateReservationCode();
    while (current.some((r) => r.code === code)) {
      code = generateReservationCode();
    }

    const initialStatus = input.status ?? 'confirmada';
    const reservation: Reservation = {
      code,
      date: input.date,
      time: input.time,
      guests: input.guests,
      zone: input.zone,
      occasion: input.occasion,
      name: input.name.trim(),
      phone: input.phone.trim(),
      notes: input.notes.trim(),
      status: initialStatus,
      createdAt: new Date().toISOString(),
      ...(initialStatus === 'cancelada' ? { cancelledAt: new Date().toISOString() } : {}),
    };

    const next = [reservation, ...current];
    writeReservations(next);
    return { reservation, all: next };
  },

  async updateStatus(code, status) {
    const current = readReservations();
    const next = current.map((r) => {
      if (r.code !== code) return r;
      if (status === 'cancelada') {
        return { ...r, status, cancelledAt: new Date().toISOString() };
      }
      const copy = { ...r, status };
      delete copy.cancelledAt;
      return copy;
    });
    writeReservations(next);
    return next;
  },

  async updateReservation(reservation) {
    const current = readReservations();
    const normalized: Reservation =
      reservation.status === 'cancelada'
        ? {
            ...reservation,
            cancelledAt: reservation.cancelledAt ?? new Date().toISOString(),
          }
        : (() => {
            const copy = { ...reservation };
            delete copy.cancelledAt;
            return copy;
          })();
    const next = current.map((r) => (r.code === normalized.code ? normalized : r));
    writeReservations(next);
    return next;
  },

  async deleteReservation(code) {
    const current = readReservations();
    const next = current.filter((r) => r.code !== code);
    writeReservations(next);
    return next;
  },

  async replaceAll(reservations) {
    writeReservations(reservations);
    return reservations;
  },

  async resetDefaults() {
    const seeded = buildReservationsSeed();
    writeReservations(seeded);
    return seeded;
  },
};
