import { AnimatePresence, motion } from 'framer-motion';
import { CalendarPlus, CalendarX2, RotateCcw, Search, Timer, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { ReservationStatus } from '../../types';
import {
  CANCEL_REACTIVATE_WINDOW_MS,
  formatDateEs,
  getCancelGraceRemainingMs,
  isVisibleInUserLookup,
  normalizeText,
  RESERVATION_STATUS_META,
} from '../../utils/formatters';

interface ReservationLookupProps {
  nowMs: number;
  onCreateNew?: () => void;
}

export function ReservationLookup({ nowMs, onCreateNew }: ReservationLookupProps) {
  const { reservations, updateReservationStatus } = useApp();

  const [query, setQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>('all');

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return reservations
      .filter((r) => {
        // Auto-hide cancelled reservations once the 20s reactivation window expires
        if (!isVisibleInUserLookup(r, nowMs)) return false;
        if (dateFilter && r.date !== dateFilter) return false;
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (q) {
          const hay = normalizeText(
            `${r.code} ${r.name} ${r.phone} ${r.zone} ${r.date} ${r.time} ${r.occasion}`
          );
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [reservations, nowMs, query, dateFilter, statusFilter]);

  const hasFilters = Boolean(query.trim() || dateFilter || statusFilter !== 'all');

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar reserva por código, nombre o teléfono"
            placeholder="Buscar por código (CN-...), nombre o WhatsApp..."
            className="w-full h-10 pl-10 pr-3.5 rounded-2xl text-xs sm:text-sm border border-white/15 bg-white/[0.05] text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500/60"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filtrar por fecha"
            className="h-10 px-3 rounded-2xl text-xs font-semibold border border-white/15 bg-[#121218] text-white focus:outline-none focus:ring-2 focus:ring-amber-500/60"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ReservationStatus)}
            aria-label="Filtrar por estado"
            className="h-10 px-3 rounded-2xl text-xs font-semibold border border-white/15 bg-[#121218] text-white focus:outline-none focus:ring-2 focus:ring-amber-500/60"
          >
            <option value="all">Todos los estados</option>
            <option value="pendiente">Pendientes</option>
            <option value="confirmada">Confirmadas</option>
            <option value="en_mesa">En mesa</option>
            <option value="completada">Completadas</option>
            <option value="cancelada">Canceladas (20s)</option>
          </select>
        </div>

        {hasFilters ? (
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="tabular-nums">
              {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}
            </span>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDateFilter('');
                setStatusFilter('all');
              }}
              className="cursor-pointer font-bold text-[#ff2e3f] hover:text-red-300"
            >
              Ver todas
            </button>
          </div>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl p-8 border border-white/12 bg-white/[0.03] text-center space-y-3">
          <CalendarX2 className="w-8 h-8 text-zinc-500 mx-auto" aria-hidden="true" />
          <div className="text-sm font-bold text-white">No hay reservas disponibles</div>
          <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
            {statusFilter === 'cancelada'
              ? 'Las reservas canceladas se retiran automáticamente tras 20 segundos. Si deseas asistir, crea una nueva reserva.'
              : 'Prueba buscando otro nombre, código CN-XXXX o crea una nueva reserva.'}
          </p>
          {onCreateNew ? (
            <button
              type="button"
              onClick={onCreateNew}
              className="cn-btn-crimson cursor-pointer h-9 px-4 rounded-xl text-xs font-bold text-white border border-white/20 inline-flex items-center gap-1.5"
            >
              <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hacer una nueva reserva</span>
            </button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false} mode="popLayout">
            {filtered.map((res) => {
              const isCancelled = res.status === 'cancelada';
              const remainingMs = getCancelGraceRemainingMs(res, nowMs);
              const remainingSeconds = Math.ceil(remainingMs / 1000);
              const progressPct = Math.min(
                100,
                Math.max(0, (remainingMs / CANCEL_REACTIVATE_WINDOW_MS) * 100)
              );
              const meta =
                RESERVATION_STATUS_META[res.status] ?? RESERVATION_STATUS_META.confirmada;

              return (
                <motion.div
                  key={res.code}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: isCancelled ? 0.85 : 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className={`rounded-2xl p-4 border space-y-2.5 overflow-hidden ${
                    isCancelled
                      ? 'border-amber-500/35 bg-red-950/20'
                      : 'border-white/14 bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-rock text-lg tracking-wider text-yellow-300 tabular-nums">
                          {res.code}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-white mt-0.5">{res.name}</div>
                      <div className="text-xs tabular-nums text-zinc-400">{res.phone}</div>
                    </div>

                    <div className="text-right text-xs">
                      <div className="font-bold text-white capitalize">
                        {formatDateEs(res.date)}
                      </div>
                      <div className="font-extrabold tabular-nums mt-0.5 text-amber-300">
                        {res.time} · {res.guests} pers.
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full border border-white/12 bg-white/[0.06] text-zinc-200">
                      {res.zone}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full border border-white/12 bg-white/[0.06] text-zinc-200">
                      {res.occasion}
                    </span>
                  </div>

                  {res.notes ? (
                    <p className="text-xs italic text-zinc-400">“{res.notes}”</p>
                  ) : null}

                  {/* Live 20s Grace Progress Bar when Cancelled */}
                  {isCancelled ? (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-[11px] text-amber-300 font-semibold">
                        <span className="inline-flex items-center gap-1">
                          <Timer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Se quitará de esta lista en {remainingSeconds}s</span>
                        </span>
                        <span className="text-zinc-400">Reactiva antes de que expire</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#ff2e3f] to-amber-400 transition-[width] duration-200 ease-linear"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                    {!isCancelled ? (
                      <button
                        type="button"
                        onClick={() => void updateReservationStatus(res.code, 'cancelada')}
                        className="cn-press cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-red-500/35 text-red-300 hover:bg-red-500/15"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Cancelar reserva</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void updateReservationStatus(res.code, 'confirmada')}
                        className="cn-press cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border border-emerald-400/45 bg-emerald-500/18 text-emerald-200 hover:bg-emerald-500/28 tabular-nums"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reactivar ({remainingSeconds}s)</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
