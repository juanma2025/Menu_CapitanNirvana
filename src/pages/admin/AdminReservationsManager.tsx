import {
  CalendarDays,
  Clock,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { useApp } from '../../context/useApp';
import type { ReservationStatus } from '../../types';
import {
  addDays,
  ALL_TIME_SLOTS,
  formatDateEs,
  getTodayYMD,
  normalizeText,
  RESERVATION_OCCASIONS,
  RESERVATION_STATUS_META,
  RESERVATION_ZONES,
  toYMD,
} from '../../utils/formatters';

const ALL_STATUSES: ReservationStatus[] = [
  'pendiente',
  'confirmada',
  'en_mesa',
  'completada',
  'cancelada',
];

export function AdminReservationsManager() {
  const {
    adminReservations: reservations,
    createAdminReservation: createReservation,
    updateReservationStatusAdmin: updateReservationStatus,
    deleteReservationAdmin: deleteReservation,
  } = useApp();

  const [todayYMD] = useState(() => getTodayYMD());
  const [tomorrowYMD] = useState(() => toYMD(addDays(new Date(), 1)));

  const [dateFilter, setDateFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>('all');
  const [query, setQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return reservations
      .filter((r) => {
        if (dateFilter && r.date !== dateFilter) return false;
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (q) {
          const hay = normalizeText(
            `${r.code} ${r.name} ${r.phone} ${r.zone} ${r.occasion} ${r.notes}`
          );
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [reservations, dateFilter, statusFilter, query]);

  // Summary of total guests grouped by time slot (active reservations only)
  const slotSummary = useMemo(() => {
    const map = new Map<string, { guests: number; count: number }>();
    for (const r of filtered) {
      if (r.status === 'cancelada') continue;
      const cur = map.get(r.time) ?? { guests: 0, count: 0 };
      cur.guests += r.guests;
      cur.count += 1;
      map.set(r.time, cur);
    }
    return Array.from(map.entries()).sort(
      (a, b) => ALL_TIME_SLOTS.indexOf(a[0]) - ALL_TIME_SLOTS.indexOf(b[0])
    );
  }, [filtered]);

  const totalActiveGuests = useMemo(
    () =>
      filtered
        .filter((r) => r.status !== 'cancelada')
        .reduce((sum, r) => sum + r.guests, 0),
    [filtered]
  );

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDateFilter('')}
            className={`cn-press cursor-pointer px-3 py-1.5 rounded-xl text-xs font-bold border ${
              dateFilter === ''
                ? 'bg-white text-zinc-950 border-transparent'
                : 'bg-white/[0.06] text-zinc-300 border-white/14'
            }`}
          >
            Todas las fechas
          </button>
          <button
            type="button"
            onClick={() => setDateFilter(todayYMD)}
            className={`cn-press cursor-pointer px-3 py-1.5 rounded-xl text-xs font-bold border ${
              dateFilter === todayYMD
                ? 'bg-white text-zinc-950 border-transparent'
                : 'bg-white/[0.06] text-zinc-300 border-white/14'
            }`}
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => setDateFilter(tomorrowYMD)}
            className={`cn-press cursor-pointer px-3 py-1.5 rounded-xl text-xs font-bold border ${
              dateFilter === tomorrowYMD
                ? 'bg-white text-zinc-950 border-transparent'
                : 'bg-white/[0.06] text-zinc-300 border-white/14'
            }`}
          >
            Mañana
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="cn-btn-crimson cursor-pointer h-10 px-4 rounded-xl text-xs font-bold text-white border border-white/20 inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Registrar desde Recepción</span>
        </button>
      </div>

      {/* Filters Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
        <div className="relative md:col-span-5">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por código CN-XXXX, nombre, teléfono o zona..."
            className="w-full h-10 pl-10 pr-3.5 rounded-xl text-xs sm:text-sm border border-white/15 bg-black/50 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#ff1f32]/65"
          />
        </div>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Seleccionar fecha de agenda"
          className="md:col-span-4 h-10 px-3 rounded-xl text-xs font-semibold border border-white/15 bg-[#121218] text-white"
        />

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | ReservationStatus)
          }
          aria-label="Filtrar reservas por estado"
          className="md:col-span-3 h-10 px-3 rounded-xl text-xs font-semibold border border-white/15 bg-[#121218] text-white"
        >
          <option value="all">Todos los estados</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {RESERVATION_STATUS_META[st].label}
            </option>
          ))}
        </select>
      </div>

      {/* Summary of Guests by Time Slot */}
      <div className="rounded-2xl p-4 border border-white/14 bg-white/[0.04] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-300">
            <Clock className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <span>
              Resumen de personas por horario{' '}
              {dateFilter ? `(${formatDateEs(dateFilter)})` : '(Agenda filtrada)'}
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white tabular-nums">
            <Users className="w-4 h-4 text-[#ff2e3f]" aria-hidden="true" />
            <span>{totalActiveGuests} personas activas</span>
          </div>
        </div>

        {slotSummary.length === 0 ? (
          <p className="text-xs text-zinc-400">
            Sin comensales activos registrados en este filtro.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {slotSummary.map(([slot, info]) => (
              <div
                key={slot}
                className="px-3 py-2 rounded-xl border border-white/14 bg-black/45 flex items-center gap-2.5 text-xs"
              >
                <span className="font-bold text-amber-300 tabular-nums">{slot}</span>
                <span className="text-zinc-500">·</span>
                <span className="font-extrabold text-white tabular-nums">
                  {info.guests} pers.
                </span>
                <span className="text-[11px] text-zinc-400 tabular-nums">
                  ({info.count} {info.count === 1 ? 'mesa' : 'mesas'})
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reservations Agenda List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl p-10 border border-white/12 bg-white/[0.03] text-center space-y-2">
          <CalendarDays className="w-8 h-8 text-zinc-500 mx-auto" aria-hidden="true" />
          <div className="text-sm font-bold text-white">Sin reservas en esta vista</div>
          <p className="text-xs text-zinc-400">
            Cambia el filtro o registra una nueva reserva desde recepción.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((res) => {
            const meta = RESERVATION_STATUS_META[res.status];
            return (
              <div
                key={res.code}
                className="rounded-2xl p-4 border border-white/14 bg-white/[0.04] hover:border-white/24 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-rock text-lg tracking-wider text-yellow-300 tabular-nums">
                      {res.code}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/[0.07] text-zinc-200 border border-white/12">
                      {res.zone}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/[0.07] text-zinc-300 border border-white/12">
                      {res.occasion}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <span className="font-bold text-sm text-white">{res.name}</span>
                    <span className="text-zinc-300 tabular-nums">{res.phone}</span>
                    <span className="text-amber-300 font-bold tabular-nums capitalize">
                      {formatDateEs(res.date)} · {res.time} · {res.guests} personas
                    </span>
                  </div>

                  {res.notes ? (
                    <p className="text-xs italic text-zinc-400">“{res.notes}”</p>
                  ) : null}
                </div>

                {/* Status Lifecycle Selector + Delete */}
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={res.status}
                    onChange={(e) =>
                      void updateReservationStatus(
                        res.code,
                        e.target.value as ReservationStatus
                      )
                    }
                    aria-label={`Cambiar estado de reserva ${res.code}`}
                    className="h-9 px-3 rounded-xl text-xs font-bold border border-white/18 bg-[#121218] text-white cursor-pointer"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {RESERVATION_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`¿Eliminar permanentemente la reserva ${res.code}?`)) {
                        void deleteReservation(res.code);
                      }
                    }}
                    className="cn-press cursor-pointer h-9 w-9 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-300 flex items-center justify-center"
                    title="Eliminar reserva"
                    aria-label={`Eliminar reserva ${res.code}`}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Manual Reception Registration Modal */}
      {showCreateModal ? (
        <ManualReservationModal
          defaultDate={dateFilter || todayYMD}
          onClose={() => setShowCreateModal(false)}
          onCreate={async (payload) => {
            await createReservation(payload);
            setShowCreateModal(false);
          }}
        />
      ) : null}
    </div>
  );
}

function ManualReservationModal({
  defaultDate,
  onClose,
  onCreate,
}: {
  defaultDate: string;
  onClose: () => void;
  onCreate: (input: {
    date: string;
    time: string;
    guests: number;
    zone: string;
    occasion: string;
    name: string;
    phone: string;
    notes: string;
    status: ReservationStatus;
  }) => Promise<void>;
}) {
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState('8:00 PM');
  const [guests, setGuests] = useState(4);
  const [zone, setZone] = useState<string>(RESERVATION_ZONES[0]);
  const [occasion, setOccasion] = useState<string>(RESERVATION_OCCASIONS[0]);
  const [status, setStatus] = useState<ReservationStatus>('confirmada');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    await onCreate({ date, time, guests, zone, occasion, name, phone, notes, status });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Registrar reserva manual desde recepción"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cn-glass-strong border border-white/22 rounded-3xl w-full max-w-lg p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-rock text-2xl tracking-wide text-white">
              REGISTRO MANUAL · RECEPCIÓN
            </h3>
            <p className="text-xs text-zinc-400">
              Registra reservas telefónicas, WhatsApp o walk-in
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer w-9 h-9 rounded-full border border-white/15 bg-white/[0.08] text-white flex items-center justify-center"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Fecha *</span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#121218] text-white"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Hora *</span>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#121218] text-white"
              >
                {ALL_TIME_SLOTS.map((sl) => (
                  <option key={sl} value={sl}>
                    {sl}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Personas</span>
              <input
                type="number"
                min={1}
                max={30}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value) || 1)}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white tabular-nums"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Estado inicial</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ReservationStatus)}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#121218] text-white"
              >
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {RESERVATION_STATUS_META[st].label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Zona</span>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#121218] text-white"
              >
                {RESERVATION_ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Ocasión</span>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#121218] text-white"
              >
                {RESERVATION_OCCASIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Nombre cliente *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Laura Gómez"
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Teléfono / WhatsApp *</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ej. 300 464 7851"
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white"
              />
            </label>
          </div>

          <label className="space-y-1 text-xs block">
            <span className="font-bold text-zinc-400">Notas de recepción</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Reserva telefónica, mesa #4..."
              className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white"
            />
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-white/12">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer h-10 px-4 rounded-xl border border-white/15 text-xs font-bold text-zinc-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="cn-btn-crimson cursor-pointer h-10 px-5 rounded-xl text-xs font-bold text-white border border-white/20"
            >
              Registrar Reserva
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
