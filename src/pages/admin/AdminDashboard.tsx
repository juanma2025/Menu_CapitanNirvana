import {
  CalendarDays,
  Check,
  DatabaseBackup,
  Download,
  ExternalLink,
  KeyRound,
  LogOut,
  RotateCcw,
  Upload,
  UtensilsCrossed,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import { adminAuth } from '../../services/adminAuth';
import { getTodayYMD } from '../../utils/formatters';
import { AdminMenuManager } from './AdminMenuManager';
import { AdminReservationsManager } from './AdminReservationsManager';

type AdminTab = 'menu' | 'reservations' | 'backup';

export function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const {
    categories,
    items,
    adminReservations: reservations,
    siteConfig,
    exportBackup,
    importBackup,
    resetAllDefaults,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('menu');
  const [backupMessage, setBackupMessage] = useState<{
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);
  const [currentCode, setCurrentCode] = useState('');
  const [newCode, setNewCode] = useState('');
  const [codeStatus, setCodeStatus] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [updatingCode, setUpdatingCode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const handleExportJson = async () => {
    try {
      const payload = await exportBackup();
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `capitan-nirvana-respaldo-${todayYMD}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupMessage({
        tone: 'ok',
        text: `Respaldo JSON exportado (${payload.items.length} productos, ${payload.reservations.length} reservas).`,
      });
    } catch {
      setBackupMessage({ tone: 'error', text: 'No se pudo generar el respaldo JSON.' });
    }
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importBackup(text);
      setBackupMessage({
        tone: 'ok',
        text: `Configuración importada exitosamente desde ${file.name}.`,
      });
    } catch (err) {
      setBackupMessage({
        tone: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Archivo JSON inválido. Verifica el formato del respaldo.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUpdateCode = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentCode.trim() || newCode.trim().length < 8 || updatingCode) return;
    setUpdatingCode(true);
    setCodeStatus(null);
    try {
      const res = await adminAuth.changeAccessCode(currentCode, newCode);
      if (res.ok) {
        setCurrentCode('');
        setNewCode('');
        setCodeStatus({
          tone: 'ok',
          text: 'Código de acceso actualizado con cifrado bcrypt en Supabase. Otras sesiones fueron revocadas.',
        });
      } else {
        setCodeStatus({
          tone: 'err',
          text: res.error || 'No se pudo actualizar el código de acceso.',
        });
      }
    } finally {
      setUpdatingCode(false);
    }
  };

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
            {reservations.length} en historial local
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
            {
              id: 'backup',
              label: 'Respaldo JSON & Seguridad',
              icon: <DatabaseBackup className="w-4 h-4" />,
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
          {activeTab === 'backup' ? (
            <div className="space-y-6 max-w-2xl">
              <div className="space-y-2">
                <h2 className="font-rock text-2xl tracking-wide text-white">
                  RESPALDO COMPLETO EN JSON
                </h2>
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  Exporta o importa toda la configuración de Capitán Nirvana (las categorías,
                  todos los productos y precios, destacados de la landing, almuerzos y agenda de
                  reservas).
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void handleExportJson()}
                  className="cn-btn-crimson cursor-pointer h-11 px-5 rounded-xl text-xs sm:text-sm font-bold text-white border border-white/20 inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Exportar Respaldo (.json)</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="cn-press cursor-pointer h-11 px-5 rounded-xl text-xs sm:text-sm font-bold text-white border border-white/18 bg-white/[0.08] hover:bg-white/[0.14] inline-flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Importar Respaldo (.json)</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => void handleImportFile(e)}
                  className="hidden"
                />
              </div>

              {backupMessage ? (
                <div
                  className={`rounded-2xl px-4 py-3 text-xs font-semibold border ${
                    backupMessage.tone === 'ok'
                      ? 'bg-emerald-500/18 text-emerald-200 border-emerald-400/35'
                      : 'bg-red-600/20 text-red-200 border-red-500/40'
                  }`}
                >
                  {backupMessage.text}
                </div>
              ) : null}

              {/* Access Code Rotation via Supabase bcrypt RPC */}
              <form
                onSubmit={(e) => void handleUpdateCode(e)}
                className="rounded-2xl p-5 border border-white/14 bg-white/[0.03] space-y-3"
              >
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-300">
                  <KeyRound className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span>Rotar código único de administrador (Supabase bcrypt)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="password"
                    required
                    value={currentCode}
                    onChange={(e) => setCurrentCode(e.target.value)}
                    placeholder="Código actual"
                    className="h-10 px-3.5 rounded-xl text-xs sm:text-sm border border-white/15 bg-black/55 text-white"
                  />
                  <input
                    type="password"
                    minLength={8}
                    maxLength={64}
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="Nuevo código (mín. 8 caracteres)"
                    className="h-10 px-3.5 rounded-xl text-xs sm:text-sm border border-white/15 bg-black/55 text-white"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={updatingCode}
                    className="cn-press cursor-pointer disabled:opacity-60 h-10 px-4 rounded-xl bg-white text-zinc-950 text-xs font-extrabold"
                  >
                    {updatingCode ? 'Actualizando...' : 'Actualizar código'}
                  </button>
                  {codeStatus ? (
                    <p
                      className={`text-xs font-bold inline-flex items-center gap-1 ${
                        codeStatus.tone === 'ok' ? 'text-emerald-400' : 'text-red-300'
                      }`}
                    >
                      {codeStatus.tone === 'ok' ? <Check className="w-3.5 h-3.5" /> : null}
                      <span>{codeStatus.text}</span>
                    </p>
                  ) : null}
                </div>
              </form>

              {/* Factory Reset */}
              <div className="rounded-2xl p-5 border border-red-500/30 bg-red-950/20 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-red-300">
                  Restaurar semilla oficial de fábrica
                </div>
                <p className="text-xs text-zinc-300">
                  Restablece las 16 categorías, todos los productos y precios exactos de la carta
                  original y los destacados iniciales.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        '¿Restaurar todos los productos, precios y reservas a la semilla oficial? Se perderán las ediciones locales no exportadas.'
                      )
                    ) {
                      void resetAllDefaults().then(() => {
                        setBackupMessage({
                          tone: 'ok',
                          text: 'Datos restaurados a la semilla oficial de Capitán Nirvana.',
                        });
                      });
                    }
                  }}
                  className="cn-press cursor-pointer h-10 px-4 rounded-xl border border-red-500/45 bg-red-600/20 hover:bg-red-600/30 text-xs font-bold text-red-200 inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Restaurar datos de fábrica</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
