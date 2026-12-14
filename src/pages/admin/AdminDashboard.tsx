import { CalendarDays, ExternalLink, LogOut, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import { getTodayYMD } from '../../utils/formatters';
import { AdminMenuManager } from './AdminMenuManager';
import { AdminReservationsManager } from './AdminReservationsManager';

type AdminTab = 'menu' | 'reservations';

export function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const { categories, items, adminReservations: reservations, siteConfig } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('menu');

  const todayYMD = getTodayYMD();
  const availableCount = items.filter((i) => (i.status ?? 'available') === 'available').length;
  const soldOutCount = items.filter((i) => i.status === 'sold_out').length;
  const todayReservations = reservations.filter(
    (r) => r.date === todayYMD && r.status !== 'cancelada'
  );
  const todayGuests = todayReservations.reduce((sum, r) => sum + r.guests, 0);
  const activeReservationsTotal = reservations.filter(
    (r) => r.status === 'pendiente' || r.status === 'confirmada' || r.status === 'en_mesa'
  ).length;

  return (
    <main className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 pt-5 pb-14 space-y-6">
      {/* Admin Header Strip */}
      <div className="cn-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#060608] border border-white/18 p-1 overflow-hidden shrink-0">
            <img
              src={siteConfig.logoUrl}
              alt="Logo Capitán Nirvana"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
          <div>
            <h1 className="font-rock text-2xl sm:text-3xl tracking-wide text-white leading-none">
              PANEL ADMINISTRADOR
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Capitán Nirvana Bar Restaurante · Control de Carta, Precios y Reservas
            </p>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2">
          <Link
            to="/carta"
            className="cn-press cursor-pointer h-9 px-3.5 rounded-xl border border-white/16 bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-white inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ver Carta en vivo</span>
          </Link>

          <button
            type="button"
            onClick={onLogout}
            className="cn-press cursor-pointer h-9 px-3.5 rounded-xl border border-red-500/35 bg-red-600/15 hover:bg-red-600/25 text-xs font-bold text-red-200 inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* Live Operational KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="cn-card rounded-2xl p-4 space-y-1">
          <div className="relative z-10 text-xs font-semibold text-zinc-400">
            Productos Disponibles
          </div>
          <div className="relative z-10 text-2xl sm:text-3xl cn-price-white">
            {availableCount}{' '}
            <span className="text-xs font-semibold text-zinc-400">/ {items.length}</span>
          </div>
          <div className="relative z-10 text-[11px] text-amber-300 tabular-nums">
            {soldOutCount} agotados hoy
          </div>
        </div>

        <div className="cn-card rounded-2xl p-4 space-y-1">
          <div className="relative z-10 text-xs font-semibold text-zinc-400">
            Reservas de Hoy
          </div>
          <div className="relative z-10 text-2xl sm:text-3xl cn-price-white">
            {todayReservations.length}
          </div>
          <div className="relative z-10 text-[11px] text-emerald-300 tabular-nums">
            {todayGuests} personas estimadas
          </div>
        </div>

        <div className="cn-card rounded-2xl p-4 space-y-1">
          <div className="relative z-10 text-xs font-semibold text-zinc-400">
            Reservas Activas Total
          </div>
          <div className="relative z-10 text-2xl sm:text-3xl cn-price-white">
            {activeReservationsTotal}
          </div>
          <div className="relative z-10 text-[11px] text-zinc-400 tabular-nums">
            {reservations.length} en historial
          </div>
        </div>

        <div className="cn-card rounded-2xl p-4 space-y-1">
          <div className="relative z-10 text-xs font-semibold text-zinc-400">
            Categorías de Carta
          </div>
          <div className="relative z-10 text-2xl sm:text-3xl cn-price-white">
            {categories.length}
          </div>
          <div className="relative z-10 text-[11px] text-zinc-400">
            Comida · Bar · Heladería
          </div>
        </div>
      </div>

      {/* Main Module Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            {
              id: 'menu',
              label: 'Gestión de Carta',
              icon: <UtensilsCrossed className="w-4 h-4" />,
            },
            {
              id: 'reservations',
              label: 'Gestión de Reservas',
              icon: <CalendarDays className="w-4 h-4" />,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`cn-press cursor-pointer h-11 px-5 rounded-2xl border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all ${
              activeTab === tab.id
                ? 'bg-white text-zinc-950 border-transparent shadow-lg'
                : 'bg-white/[0.05] text-zinc-200 border-white/14 hover:bg-white/[0.1]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Active Module Body */}
      <div className="cn-card rounded-3xl p-4 sm:p-6">
        <div className="relative z-10">
          {activeTab === 'menu' ? <AdminMenuManager /> : null}
          {activeTab === 'reservations' ? <AdminReservationsManager /> : null}
        </div>
      </div>
    </main>
  );
}
