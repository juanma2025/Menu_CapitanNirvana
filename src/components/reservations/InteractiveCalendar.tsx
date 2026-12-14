import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import type { PublicAvailabilitySlot, Reservation } from '../../types';
import { formatDateEs, getTodayYMD } from '../../utils/formatters';

interface InteractiveCalendarProps {
  year: number;
  month: number; // 0-11
  selectedDate: string;
  reservations: Reservation[];
  availability: PublicAvailabilitySlot[];
  onChangeMonth: (year: number, month: number) => void;
  onSelectDate: (ymd: string) => void;
}

const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

export function InteractiveCalendar({
  year,
  month,
  selectedDate,
  reservations,
  availability,
  onChangeMonth,
  onSelectDate,
}: InteractiveCalendarProps) {
  const todayYMD = getTodayYMD();

  const bookedDates = useMemo(() => {
    const set = new Set<string>();
    for (const slot of availability) {
      if (slot.bookingsCount > 0) set.add(slot.date);
    }
    for (const r of reservations) {
      if (r.status !== 'cancelada') set.add(r.date);
    }
    return set;
  }, [reservations, availability]);

  const monthDate = new Date(year, month, 1);
  const rawMonthTitle = monthDate.toLocaleDateString('es-CO', {
    month: 'long',
    year: 'numeric',
  });
  const monthTitle = rawMonthTitle.charAt(0).toUpperCase() + rawMonthTitle.slice(1);

  // Monday-based offset (0 = Mon ... 6 = Sun)
  const firstWeekday = (monthDate.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrev = () => {
    if (month === 0) onChangeMonth(year - 1, 11);
    else onChangeMonth(year, month - 1);
  };

  const handleNext = () => {
    if (month === 11) onChangeMonth(year + 1, 0);
    else onChangeMonth(year, month + 1);
  };

  return (
    <div className="rounded-2xl p-4 border border-white/15 bg-white/[0.04] space-y-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handlePrev}
          className="cn-press cursor-pointer w-8 h-8 rounded-full border border-white/15 bg-white/[0.07] hover:bg-white/[0.14] text-white flex items-center justify-center"
          aria-label="Mes anterior"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="text-sm font-extrabold tracking-tight text-white">
          {monthTitle}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="cn-press cursor-pointer w-8 h-8 rounded-full border border-white/15 bg-white/[0.07] hover:bg-white/[0.14] text-white flex items-center justify-center"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-zinc-400">
        {WEEKDAYS.map((wd) => (
          <span key={wd}>{wd}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstWeekday }).map((_, idx) => (
          <div key={`empty-${idx}`} />
        ))}

        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const ymd = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isPast = ymd < todayYMD;
          const isSelected = ymd === selectedDate;
          const isToday = ymd === todayYMD;
          const hasBooking = bookedDates.has(ymd);

          return (
            <button
              key={ymd}
              type="button"
              disabled={isPast}
              onClick={() => onSelectDate(ymd)}
              aria-pressed={isSelected}
              className={`cn-press h-10 rounded-xl border flex flex-col items-center justify-center text-xs font-bold tabular-nums relative transition-all ${
                isPast
                  ? 'opacity-25 cursor-not-allowed border-transparent text-zinc-500'
                  : isSelected
                    ? 'cursor-pointer border-transparent text-white shadow-[0_6px_14px_rgba(200,30,39,0.42)]'
                    : isToday
                      ? 'cursor-pointer bg-white/[0.08] text-yellow-300 border-yellow-400/50 hover:bg-white/[0.14]'
                      : 'cursor-pointer bg-transparent text-white border-transparent hover:bg-white/10'
              }`}
              style={
                isSelected
                  ? { background: 'linear-gradient(135deg, #c81e27, #e58812)' }
                  : undefined
              }
            >
              <span>{day}</span>
              {hasBooking ? (
                <span
                  className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                    isSelected ? 'bg-white' : 'bg-amber-400'
                  }`}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/12 text-xs text-zinc-300">
        <span>
          Fecha elegida:{' '}
          <strong className="text-yellow-300 capitalize">{formatDateEs(selectedDate)}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5 text-zinc-400">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          <span>Con reservas</span>
        </span>
      </div>
    </div>
  );
}
