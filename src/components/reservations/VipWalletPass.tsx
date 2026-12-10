import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Reservation } from '../../types';
import { formatDateEs } from '../../utils/formatters';
import { WhatsAppIcon } from '../icons/RockIcons';

interface VipWalletPassProps {
  reservation: Reservation;
  onViewRegistered?: () => void;
}

export function VipWalletPass({ reservation, onViewRegistered }: VipWalletPassProps) {
  const { siteConfig } = useApp();

  const waMessage = [
    '*RESERVA CAPITÁN NIRVANA*',
    `Código: *${reservation.code}*`,
    `Fecha: ${formatDateEs(reservation.date)}`,
    `Hora: ${reservation.time}`,
    `Personas: ${reservation.guests}`,
    `Zona: ${reservation.zone}`,
    `Ocasión: ${reservation.occasion}`,
    `Titular: ${reservation.name}`,
    `WhatsApp: ${reservation.phone}`,
    reservation.notes ? `Notas: ${reservation.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const waHref = `${siteConfig.whatsappUrl}?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="cn-wallet-pass rounded-3xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-black p-1 border border-white/18 shrink-0 overflow-hidden">
            <img
              src={siteConfig.logoUrl}
              alt="Capitán Nirvana"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              PASE VIP REGISTRADO
            </div>
            <div className="font-rock text-2xl tracking-wider text-white mt-0.5 tabular-nums">
              {reservation.code}
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Confirmada</span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <div className="text-zinc-400">Fecha</div>
          <div className="font-bold text-white mt-0.5 capitalize">
            {formatDateEs(reservation.date)}
          </div>
        </div>
        <div>
          <div className="text-zinc-400">Hora · Personas</div>
          <div className="font-bold text-amber-300 mt-0.5 tabular-nums">
            {reservation.time} · {reservation.guests} pers.
          </div>
        </div>
        <div>
          <div className="text-zinc-400">Titular</div>
          <div className="font-bold text-white mt-0.5">{reservation.name}</div>
        </div>
        <div>
          <div className="text-zinc-400">Zona · Ocasión</div>
          <div className="font-bold text-white mt-0.5">
            {reservation.zone} · {reservation.occasion}
          </div>
        </div>
      </div>

      {reservation.notes ? (
        <div className="rounded-xl px-3 py-2 bg-black/35 border border-white/10 text-xs text-zinc-300">
          “{reservation.notes}”
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2 pt-2 border-t border-white/15">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 cn-press cursor-pointer h-10 px-4 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-green-500 hover:brightness-105 shadow-lg"
        >
          <WhatsAppIcon className="w-4 h-4 shrink-0" />
          <span>Confirmar al WhatsApp {siteConfig.whatsapp}</span>
        </a>

        {onViewRegistered ? (
          <button
            type="button"
            onClick={onViewRegistered}
            className="cn-press cursor-pointer h-10 px-4 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/16 text-white border border-white/20"
          >
            Ver registradas
          </button>
        ) : null}
      </div>
    </div>
  );
}
