import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';

export function DynamicIsland() {
  const { islandNotice, activeReservationCount, openReservationsDrawer } = useApp();

  const message =
    islandNotice?.message ??
    `C.C. Galerías Local 215 · ${activeReservationCount} ${
      activeReservationCount === 1 ? 'reserva activa' : 'reservas activas'
    }`;
  const pill = islandNotice?.pill ?? 'ROCK';

  return (
    <motion.button
      key={islandNotice ? `pulse-${islandNotice.pulseKey}` : 'idle'}
      type="button"
      onClick={() => openReservationsDrawer('new')}
      initial={islandNotice ? { scale: 0.96 } : false}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className="cn-dynamic-island cn-press hidden lg:flex items-center gap-2.5 px-4 py-1.5 rounded-full cursor-pointer max-w-sm"
      title="Abrir calendario de Reservas"
      aria-live="polite"
    >
      <span className="w-2 h-2 rounded-full bg-[#ff1f32] animate-pulse shrink-0 shadow-[0_0_8px_#ff1f32]" />
      <span className="text-xs font-medium tracking-tight truncate text-zinc-100">
        {message}
      </span>
      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase tabular-nums shrink-0 bg-red-600/25 text-red-200 border border-red-500/35">
        {pill}
      </span>
    </motion.button>
  );
}
