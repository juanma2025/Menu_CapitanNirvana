import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { getExpectedAdminPin } from '../../services/adminAuth';

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const { siteConfig } = useApp();
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === getExpectedAdminPin()) {
      setError('');
      onSuccess();
    } else {
      setError('PIN incorrecto. Verifica la clave de administración.');
    }
  };

  return (
    <main className="relative z-10 min-h-[82dvh] flex items-center justify-center px-4 py-12">
      <div className="cn-card rounded-3xl p-6 sm:p-8 w-full max-w-md space-y-6">
        <div className="relative z-10 flex flex-col items-center text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-[#060608] border border-white/18 p-1.5 overflow-hidden shadow-xl">
            <img
              src={siteConfig.logoUrl}
              alt="Logo Capitán Nirvana"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
          <div>
            <h1 className="font-rock text-3xl tracking-wider text-white">
              PANEL ADMINISTRADOR
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Gestión de Carta Digital, Precios, Reservas y Respaldos
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-pin-input"
              className="text-xs font-bold uppercase tracking-wider text-zinc-400 block"
            >
              PIN de acceso
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="admin-pin-input"
                type={showPin ? 'text' : 'password'}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError('');
                }}
                autoFocus
                required
                placeholder="Ingresa el PIN"
                className="w-full h-11 pl-10 pr-11 rounded-2xl text-sm font-semibold tracking-widest border border-white/18 bg-black/55 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#ff1f32]/70"
              />
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                aria-label={showPin ? 'Ocultar PIN' : 'Mostrar PIN'}
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-2xl px-3.5 py-2.5 text-xs font-semibold bg-red-600/20 text-red-200 border border-red-500/40"
            >
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full cn-btn-crimson cursor-pointer h-11 rounded-2xl text-sm font-bold text-white border border-white/20 inline-flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Ingresar al Panel</span>
          </button>

          <p className="text-[11px] text-center text-zinc-400 leading-relaxed">
            Entorno local listo para conectar autenticación real. PIN inicial por defecto:{' '}
            <code className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono">2006</code>
          </p>
        </form>

        <div className="relative z-10 pt-3 border-t border-white/12 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Volver a Capitán Nirvana</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
