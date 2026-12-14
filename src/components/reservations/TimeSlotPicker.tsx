import { Clock } from 'lucide-react';
import { useMemo } from 'react';
import type { PublicAvailabilitySlot, Reservation } from '../../types';
import { TIME_SLOT_GROUPS } from '../../utils/formatters';

interface TimeSlotPickerProps {
  selectedDate: string;
  selectedTime: string;
  reservations: Reservation[];
  availability: PublicAvailabilitySlot[];
  onSelectTime: (slot: string) => void;
}

export function TimeSlotPicker({
  selectedDate,
  selectedTime,
  reservations,
  availability,
  onSelectTime,
}: TimeSlotPickerProps) {
  const slotCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of availability) {
      if (item.date === selectedDate && item.bookingsCount > 0) {
        map.set(item.time, item.bookingsCount);
      }
    }
    if (map.size === 0) {
      for (const r of reservations) {
        if (r.date === selectedDate && r.status !== 'cancelada') {
          map.set(r.time, (map.get(r.time) ?? 0) + 1);
        }
      }
    }
    return map;
  }, [availability, reservations, selectedDate]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>Hora de llegada</span>
        </span>
        <span className="text-xs font-bold text-amber-300 tabular-nums">{selectedTime}</span>
      </div>

      <div className="space-y-3">
        {TIME_SLOT_GROUPS.map((group) => (
          <div key={group.id} className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {group.label}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {group.slots.map((slot) => {
                const active = slot === selectedTime;
                const countAtSlot = slotCounts.get(slot) ?? 0;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => onSelectTime(slot)}
                    aria-pressed={active}
                    className={`cn-press cursor-pointer py-2 px-2 rounded-xl border text-xs font-bold tabular-nums transition-all flex flex-col items-center justify-center ${
                      active
                        ? 'bg-white text-zinc-950 border-transparent shadow-md'
                        : 'bg-white/[0.04] text-zinc-200 border-white/14 hover:bg-white/[0.1] hover:border-white/25'
                    }`}
                  >
                    <span>{slot}</span>
                    {countAtSlot > 0 ? (
                      <span
                        className={`text-[10px] font-semibold ${
                          active ? 'text-zinc-700' : 'text-amber-300/90'
                        }`}
                      >
                        {countAtSlot} res.
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
