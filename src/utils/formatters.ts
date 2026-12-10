import type { MenuTag, MenuWorld, Reservation, ReservationStatus, TimeSlotGroup } from '../types';

export const CANCEL_REACTIVATE_WINDOW_MS = 20_000;

export function getCancelGraceRemainingMs(reservation: Reservation, nowMs: number): number {
  if (reservation.status !== 'cancelada' || !reservation.cancelledAt) return 0;
  const cancelledAtMs = Date.parse(reservation.cancelledAt);
  if (Number.isNaN(cancelledAtMs)) return 0;
  const elapsed = Math.max(0, nowMs - cancelledAtMs);
  return Math.max(0, CANCEL_REACTIVATE_WINDOW_MS - elapsed);
}

export function isVisibleInUserLookup(reservation: Reservation, nowMs: number): boolean {
  if (reservation.status !== 'cancelada') return true;
  return getCancelGraceRemainingMs(reservation, nowMs) > 0;
}

export function formatCOP(amount: number): string {
  if (!amount || amount <= 0) return 'Consultar';
  return '$ ' + Math.round(amount).toLocaleString('es-CO');
}

export function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function toYMD(dateObj: Date): string {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateObj: Date, days: number): Date {
  return new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate() + days);
}

export function getTodayYMD(): string {
  return toYMD(new Date());
}

export function formatDateEs(ymd: string): string {
  if (!ymd) return '';
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return ymd;
  const [y, m, d] = parts;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('es-CO', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function generateReservationCode(): string {
  return `CN-${Math.floor(1000 + Math.random() * 9000)}`;
}

export const WORLD_LABELS: Record<'all' | MenuWorld, string> = {
  all: 'Toda la Carta',
  comida: 'Comida & Parrilla',
  bar: 'Bar & Licores',
  heladeria: 'Heladería & Bebidas',
};

export const TAG_LABELS: Record<'all' | MenuTag | 'fav', string> = {
  all: 'Todos',
  new: 'Nuevos',
  specialty: 'Especialidad',
  promo: 'Promos',
  spicy: 'Picante',
  veggie: 'Veggie',
  fav: 'Guardados',
};

export const RESERVATION_STATUS_META: Record<
  ReservationStatus,
  { label: string; badgeClass: string }
> = {
  pendiente: {
    label: 'Pendiente',
    badgeClass: 'bg-amber-500/18 text-amber-300 border-amber-400/35',
  },
  confirmada: {
    label: 'Confirmada',
    badgeClass: 'bg-emerald-500/18 text-emerald-300 border-emerald-400/35',
  },
  en_mesa: {
    label: 'En mesa',
    badgeClass: 'bg-sky-500/18 text-sky-300 border-sky-400/35',
  },
  completada: {
    label: 'Completada',
    badgeClass: 'bg-purple-500/18 text-purple-300 border-purple-400/35',
  },
  cancelada: {
    label: 'Cancelada',
    badgeClass: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
  },
};

export const TIME_SLOT_GROUPS: TimeSlotGroup[] = [
  {
    id: 'almuerzo',
    label: 'Almuerzo',
    slots: ['12:00 PM', '12:30 PM', '1:00 PM', '2:00 PM'],
  },
  {
    id: 'tarde',
    label: 'Tarde Rock',
    slots: ['5:00 PM', '6:00 PM', '6:30 PM', '7:00 PM'],
  },
  {
    id: 'noche',
    label: 'Noche & Escenario',
    slots: ['7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM', '10:00 PM'],
  },
];

export const ALL_TIME_SLOTS: string[] = TIME_SLOT_GROUPS.flatMap((g) => g.slots);

export const RESERVATION_ZONES = [
  'Zona Escenario',
  'Salón Principal',
  'Barra Rock',
  'Mesa VIP / Grupo',
] as const;

export const RESERVATION_OCCASIONS = [
  'Parche Rockero',
  'Cumpleaños',
  'Cena / Pareja',
  'Almuerzo',
  'Celebración Grupo',
] as const;
