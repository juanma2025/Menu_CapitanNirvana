import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarDays,
  CheckCircle2,
  Minus,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useApp } from '../../context/useApp';
import { useCancelGraceClock } from '../../hooks/useCancelGraceClock';
import type { Reservation } from '../../types';
import {
  getTodayYMD,
  isVisibleInUserLookup,
  RESERVATION_OCCASIONS,
  RESERVATION_ZONES,
} from '../../utils/formatters';
import { InteractiveCalendar } from './InteractiveCalendar';
import { ReservationLookup } from './ReservationLookup';
import { TimeSlotPicker } from './TimeSlotPicker';
import { VipWalletPass } from './VipWalletPass';

interface ReservationsContentProps {
  initialTab?: 'new' | 'list';
  prefillNote?: string;
}

export function ReservationsContent({
  initialTab = 'new',
  prefillNote = '',
}: ReservationsContentProps) {
  const { reservations, publicAvailability, createReservation } = useApp();

  const [tab, setTab] = useState<'new' | 'list'>(initialTab);
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState(() => getTodayYMD());
  const [selectedTime, setSelectedTime] = useState('7:30 PM');
  const [guests, setGuests] = useState(4);
  const [zone, setZone] = useState<string>(RESERVATION_ZONES[0]);
  const [occasion, setOccasion] = useState<string>(RESERVATION_OCCASIONS[0]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState(prefillNote);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedPass, setConfirmedPass] = useState<Reservation | null>(null);

  const nowMs = useCancelGraceClock(reservations);
  const visibleLookupCount = useMemo(
    () => reservations.filter((r) => isVisibleInUserLookup(r, nowMs)).length,
    [reservations, nowMs]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || submitting) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const created = await createReservation({
        date: selectedDate,
        time: selectedTime,
        guests,
        zone,
        occasion,
        name,
        phone,
        notes,
        status: 'confirmada',
      });
      setConfirmedPass(created);
      setName('');
      setPhone('');
      setNotes('');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'No se pudo registrar la reserva. Intenta de nuevo.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Apple Segmented Tabs */}
      <div className="px-5 pt-4 shrink-0">
        <div className="grid grid-cols-2 p-1 rounded-2xl border border-white/14 bg-white/[0.06]">
          <button
            type="button"
            onClick={() => setTab('new')}
            className={`cn-press cursor-pointer py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
              tab === 'new'
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nueva Reserva</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('list')}
            className={`cn-press cursor-pointer py-2 px-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
              tab === 'list'
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Buscar / Registradas ({visibleLookupCount})</span>
            <span className="sm:hidden">Registradas ({visibleLookupCount})</span>
          </button>
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {tab === 'new' ? (
          <>
            {confirmedPass ? (
              <div className="space-y-3">
                <VipWalletPass
                  reservation={confirmedPass}
                  onViewRegistered={() => setTab('list')}
                />
                <button
                  type="button"
                  onClick={() => setConfirmedPass(null)}
                  className="w-full cn-press cursor-pointer h-10 rounded-2xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-xs font-bold text-zinc-200"
                >
                  Hacer otra reserva
                </button>
              </div>
            ) : null}

            <InteractiveCalendar
              year={calYear}
              month={calMonth}
              selectedDate={selectedDate}
              reservations={reservations}
              availability={publicAvailability}
              onChangeMonth={(y, m) => {
                setCalYear(y);
                setCalMonth(m);
              }}
              onSelectDate={setSelectedDate}
            />

            <TimeSlotPicker
              selectedDate={selectedDate}
              selectedTime={selectedTime}
              reservations={reservations}
              availability={publicAvailability}
              onSelectTime={setSelectedTime}
            />

            {/* Guests & Occasion */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <span>Número de personas</span>
                </span>
                <div className="flex items-center justify-between rounded-2xl p-1.5 border border-white/15 bg-white/[0.04]">
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    className="cn-press cursor-pointer w-9 h-9 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white flex items-center justify-center"
                    aria-label="Reducir personas"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <div className="text-center">
                    <span className="text-base font-extrabold tabular-nums text-white">
                      {guests}
                    </span>
                    <span className="text-xs ml-1.5 text-zinc-300">
                      {guests === 1 ? 'persona' : 'personas'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.min(20, g + 1))}
                    className="cn-press cursor-pointer w-9 h-9 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white flex items-center justify-center"
                    aria-label="Aumentar personas"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="cn-res-occasion"
                  className="text-xs font-bold uppercase tracking-wider text-zinc-400 inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <span>Ocasión</span>
                </label>
                <select
                  id="cn-res-occasion"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full h-[50px] px-3.5 rounded-2xl text-xs font-semibold border border-white/15 bg-[#121218] text-white focus:outline-none focus:ring-2 focus:ring-amber-500/60"
                >
                  {RESERVATION_OCCASIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Seating Zone */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider block text-zinc-400">
                Zona preferida
              </span>
              <div className="grid grid-cols-2 gap-2">
                {RESERVATION_ZONES.map((z) => {
                  const active = zone === z;
                  return (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setZone(z)}
                      aria-pressed={active}
                      className={`cn-press cursor-pointer p-3 rounded-2xl border text-xs font-semibold text-left transition-all ${
                        active
                          ? 'bg-red-600/22 border-[#ff2e3f] text-white'
                          : 'bg-white/[0.04] border-white/14 text-zinc-300 hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      {z}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Guest Form */}
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="cn-res-name"
                    className="text-xs font-bold uppercase tracking-wider block text-zinc-400"
                  >
                    Tu nombre *
                  </label>
                  <input
                    id="cn-res-name"
                    type="text"
                    required
                    maxLength={60}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Camila Rodríguez"
                    className="w-full h-11 px-3.5 rounded-2xl text-xs sm:text-sm border border-white/15 bg-white/[0.05] text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#ff1f32]/65"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cn-res-phone"
                    className="text-xs font-bold uppercase tracking-wider block text-zinc-400"
                  >
                    WhatsApp / Celular *
                  </label>
                  <input
                    id="cn-res-phone"
                    type="tel"
                    required
                    maxLength={20}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ej. 300 123 4567"
                    className="w-full h-11 px-3.5 rounded-2xl text-xs sm:text-sm border border-white/15 bg-white/[0.05] text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#ff1f32]/65"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cn-res-notes"
                  className="text-xs font-bold uppercase tracking-wider block text-zinc-400"
                >
                  Notas o antojo especial (opcional)
                </label>
                <input
                  id="cn-res-notes"
                  type="text"
                  maxLength={140}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Mesa cerca al escenario o celebración de cumpleaños..."
                  className="w-full h-11 px-3.5 rounded-2xl text-xs sm:text-sm border border-white/15 bg-white/[0.05] text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#ff1f32]/65"
                />
              </div>

              {submitError ? (
                <div
                  role="alert"
                  className="rounded-xl px-3.5 py-2.5 text-xs font-semibold bg-red-600/20 text-red-200 border border-red-500/40"
                >
                  {submitError}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full cn-btn-crimson cursor-pointer disabled:opacity-60 h-12 rounded-2xl text-sm font-bold text-white border border-white/20 flex items-center justify-center gap-2 mt-2"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Registrando...' : 'Confirmar y Registrar Reserva'}</span>
              </button>
            </form>
          </>
        ) : (
          <ReservationLookup nowMs={nowMs} onCreateNew={() => setTab('new')} />
        )}
      </div>
    </div>
  );
}

export function ReservationsDrawer() {
  const { reservationsDrawer, closeReservationsDrawer } = useApp();

  useEffect(() => {
    if (!reservationsDrawer.isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeReservationsDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reservationsDrawer.isOpen, closeReservationsDrawer]);

  return (
    <AnimatePresence>
      {reservationsDrawer.isOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={closeReservationsDrawer}
          className="fixed inset-0 z-50 flex justify-end bg-black/72 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Sistema de Reservas Capitán Nirvana"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="cn-glass-strong border-l border-white/20 w-full max-w-xl h-full flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-5 border-b border-white/14 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-rock text-2xl tracking-wide leading-none text-white">
                    RESERVAS
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/18 text-amber-300 border border-amber-400/30">
                    CAPITÁN NIRVANA
                  </span>
                </div>
                <p className="text-xs mt-1 text-zinc-400">
                  Agenda tu mesa por día, fecha y hora · Pase VIP inmediato
                </p>
              </div>
              <button
                type="button"
                onClick={closeReservationsDrawer}
                className="cn-press cursor-pointer w-9 h-9 rounded-full border border-white/15 bg-white/[0.08] hover:bg-white/[0.15] text-white flex items-center justify-center shrink-0"
                aria-label="Cerrar reservas"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <ReservationsContent
              key={`${reservationsDrawer.initialTab}-${reservationsDrawer.prefillNote}`}
              initialTab={reservationsDrawer.initialTab}
              prefillNote={reservationsDrawer.prefillNote}
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
