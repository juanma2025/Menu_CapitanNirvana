import {
  getPublicSupabase,
  getStoredAdminToken,
  getSupabaseClient,
  isSupabaseConfigured,
} from '../lib/supabaseClient';
import type { PublicAvailabilitySlot, Reservation, ReservationStatus } from '../types';
import { generateReservationCode } from '../utils/formatters';

const GUEST_TOKENS_KEY = 'cn_guest_res_tokens_v3';

interface GuestResToken {
  code: string;
  phoneLast4: string;
}

interface DbReservationRow {
  code: string;
  date: string;
  time: string;
  guests: number;
  zone: string;
  occasion: string;
  name: string;
  phone: string;
  notes: string;
  status: ReservationStatus;
  created_at: string;
  cancelled_at: string | null;
}

function extractLast4(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.slice(-4);
}

function mapRowToReservation(row: DbReservationRow): Reservation {
  return {
    code: row.code,
    date: row.date,
    time: row.time,
    guests: row.guests,
    zone: row.zone,
    occasion: row.occasion,
    name: row.name,
    phone: row.phone,
    notes: row.notes ?? '',
    status: row.status,
    createdAt: row.created_at,
    cancelledAt: row.cancelled_at ?? undefined,
  };
}

function readGuestTokens(): GuestResToken[] {
  try {
    const raw = localStorage.getItem(GUEST_TOKENS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is GuestResToken =>
        typeof t === 'object' &&
        t !== null &&
        typeof (t as GuestResToken).code === 'string' &&
        typeof (t as GuestResToken).phoneLast4 === 'string'
    );
  } catch {
    return [];
  }
}

function writeGuestTokens(tokens: GuestResToken[]): void {
  try {
    localStorage.setItem(GUEST_TOKENS_KEY, JSON.stringify(tokens.slice(0, 30)));
  } catch {
    // ignore storage errors
  }
}

function rememberGuestToken(code: string, phone: string): void {
  const phoneLast4 = extractLast4(phone);
  if (phoneLast4.length < 4) return;
  const current = readGuestTokens();
  const normalizedCode = code.trim().toUpperCase();
  const filtered = current.filter((t) => t.code.toUpperCase() !== normalizedCode);
  writeGuestTokens([{ code: normalizedCode, phoneLast4 }, ...filtered]);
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
  /** Fetches guest's own device reservations via verified RPC (zero PII leak) */
  getGuestReservations(): Promise<Reservation[]>;
  /** Recovers a reservation from another device by exact code + phone last 4 digits */
  lookupGuestReservation(code: string, phoneLast4: string): Promise<Reservation | null>;
  /** Fetches anonymized date/time booking counts for calendar dots and slot badges */
  getPublicAvailability(fromDate: string, toDate: string): Promise<PublicAvailabilitySlot[]>;
  /** Guest creates a reservation via public RPC */
  createGuest(input: CreateReservationInput): Promise<{ reservation: Reservation; all: Reservation[] }>;
  /** Guest cancels their own reservation (server timestamps cancelled_at) */
  guestCancel(code: string, phone: string): Promise<Reservation[]>;
  /** Guest reactivates their own cancelled reservation within server-enforced 20s window */
  guestReactivate(code: string, phone: string): Promise<Reservation[]>;

  /** Admin-only full list protected by Postgres RLS */
  getAllAdmin(): Promise<Reservation[]>;
  /** Admin-only manual registration protected by Postgres RLS */
  createAdmin(input: CreateReservationInput): Promise<{ reservation: Reservation; all: Reservation[] }>;
  /** Admin-only status update protected by Postgres RLS */
  updateStatusAdmin(code: string, status: ReservationStatus): Promise<Reservation[]>;
  /** Admin-only full edit protected by Postgres RLS */
  updateReservationAdmin(reservation: Reservation): Promise<Reservation[]>;
  /** Admin-only delete protected by Postgres RLS */
  deleteReservationAdmin(code: string): Promise<Reservation[]>;
  /** Admin-only bulk restore protected by Postgres RLS */
  replaceAllAdmin(reservations: Reservation[]): Promise<Reservation[]>;
}

export const reservationsRepository: ReservationsRepository = {
  async getGuestReservations() {
    if (!isSupabaseConfigured()) return [];
    const tokens = readGuestTokens();
    if (tokens.length === 0) return [];

    const supabase = getPublicSupabase();
    const { data, error } = await supabase.rpc('get_guest_reservations_v2', {
      p_tokens: tokens,
    });

    if (error || !Array.isArray(data)) return [];
    const rows = (data as DbReservationRow[]).map(mapRowToReservation);

    // Prune expired tokens that are no longer returned by the server
    const validCodes = new Set(rows.map((r) => r.code.toUpperCase()));
    const remainingTokens = tokens.filter((t) => validCodes.has(t.code.toUpperCase()));
    if (remainingTokens.length !== tokens.length) {
      writeGuestTokens(remainingTokens);
    }

    return rows;
  },

  async lookupGuestReservation(code, phoneLast4) {
    if (!isSupabaseConfigured()) return null;
    const supabase = getPublicSupabase();
    const { data, error } = await supabase.rpc('lookup_guest_reservation_by_code', {
      p_code: code.trim(),
      p_phone_last4: extractLast4(phoneLast4),
    });

    if (error || !Array.isArray(data) || data.length === 0) return null;
    const found = mapRowToReservation(data[0] as DbReservationRow);
    rememberGuestToken(found.code, found.phone);
    return found;
  },

  async getPublicAvailability(fromDate, toDate) {
    if (!isSupabaseConfigured()) return [];
    const supabase = getPublicSupabase();
    const { data, error } = await supabase.rpc('get_public_availability', {
      p_from_date: fromDate,
      p_to_date: toDate,
    });

    if (error || !Array.isArray(data)) return [];
    return (data as { date: string; time: string; bookings_count: number }[]).map((row) => ({
      date: row.date,
      time: row.time,
      bookingsCount: row.bookings_count,
    }));
  },

  async createGuest(input) {
    const supabase = getPublicSupabase();
    const { data, error } = await supabase.rpc('create_public_reservation', {
      p_date: input.date,
      p_time: input.time,
      p_guests: input.guests,
      p_zone: input.zone,
      p_occasion: input.occasion,
      p_name: input.name.trim(),
      p_phone: input.phone.trim(),
      p_notes: input.notes.trim(),
    });

    if (error || !data) {
      throw new Error(error?.message || 'No se pudo registrar la reserva.');
    }

    const reservation = mapRowToReservation(data as DbReservationRow);
    rememberGuestToken(reservation.code, reservation.phone);

    const all = getStoredAdminToken()
      ? await this.getAllAdmin()
      : await this.getGuestReservations();
    return { reservation, all };
  },

  async guestCancel(code, phone) {
    const supabase = getPublicSupabase();
    const { error } = await supabase.rpc('guest_cancel_reservation_v2', {
      p_code: code,
      p_phone_last4: extractLast4(phone),
    });
    if (error) throw new Error(error.message);
    return getStoredAdminToken() ? this.getAllAdmin() : this.getGuestReservations();
  },

  async guestReactivate(code, phone) {
    const supabase = getPublicSupabase();
    const { error } = await supabase.rpc('guest_reactivate_reservation_v2', {
      p_code: code,
      p_phone_last4: extractLast4(phone),
    });
    if (error) throw new Error(error.message);
    return getStoredAdminToken() ? this.getAllAdmin() : this.getGuestReservations();
  },

  async getAllAdmin() {
    if (!isSupabaseConfigured() || !getStoredAdminToken()) return [];
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('reservations')
      .select('*')
      .order('date', { ascending: true })
      .order('time', { ascending: true });

    if (error || !data) return [];
    return (data as DbReservationRow[]).map(mapRowToReservation);
  },

  async createAdmin(input) {
    const supabase = getSupabaseClient();
    const code = generateReservationCode();
    const status = input.status ?? 'confirmada';

    const { data, error } = await supabase
      .from('reservations')
      .insert({
        code,
        date: input.date,
        time: input.time,
        guests: input.guests,
        zone: input.zone,
        occasion: input.occasion,
        name: input.name.trim(),
        phone: input.phone.trim(),
        notes: input.notes.trim(),
        status,
        cancelled_at: status === 'cancelada' ? new Date().toISOString() : null,
      })
      .select()
      .single();

    if (error || !data) {
      throw new Error(error?.message || 'No se pudo crear la reserva desde recepción.');
    }

    const reservation = mapRowToReservation(data as DbReservationRow);
    const all = await this.getAllAdmin();
    return { reservation, all };
  },

  async updateStatusAdmin(code, status) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('reservations')
      .update({
        status,
        cancelled_at: status === 'cancelada' ? new Date().toISOString() : null,
      })
      .eq('code', code);

    if (error) throw new Error(error.message);
    return this.getAllAdmin();
  },

  async updateReservationAdmin(reservation) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('reservations')
      .update({
        date: reservation.date,
        time: reservation.time,
        guests: reservation.guests,
        zone: reservation.zone,
        occasion: reservation.occasion,
        name: reservation.name.trim(),
        phone: reservation.phone.trim(),
        notes: reservation.notes.trim(),
        status: reservation.status,
        cancelled_at:
          reservation.status === 'cancelada'
            ? reservation.cancelledAt ?? new Date().toISOString()
            : null,
      })
      .eq('code', reservation.code);

    if (error) throw new Error(error.message);
    return this.getAllAdmin();
  },

  async deleteReservationAdmin(code) {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('reservations').delete().eq('code', code);
    if (error) throw new Error(error.message);
    return this.getAllAdmin();
  },

  async replaceAllAdmin(reservations) {
    const supabase = getSupabaseClient();
    if (reservations.length > 0) {
      const rows = reservations.map((r) => ({
        code: r.code,
        date: r.date,
        time: r.time,
        guests: r.guests,
        zone: r.zone,
        occasion: r.occasion,
        name: r.name,
        phone: r.phone,
        notes: r.notes ?? '',
        status: r.status,
        created_at: r.createdAt || new Date().toISOString(),
        cancelled_at: r.status === 'cancelada' ? r.cancelledAt ?? new Date().toISOString() : null,
      }));
      const { error } = await supabase
        .from('reservations')
        .upsert(rows, { onConflict: 'code' });
      if (error) throw new Error(error.message);
    }
    return this.getAllAdmin();
  },
};
