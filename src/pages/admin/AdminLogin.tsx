import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import { adminAuth } from '../../services/adminAuth';

interface AdminLoginProps {
  onSuccess: () => Promise<void> | void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const { siteConfig } = useApp();
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim() || submitting) return;

    setSubmitting(true);
    setError('');
    try {
      const result = await adminAuth.login(code);
      if (result.ok) {
        setCode('');
        await onSuccess();
      } else {
        setError(result.error || 'Código de acceso incorrecto.');
      }
    } finally {
      setSubmitting(false);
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
              Acceso protegido por verificación en servidor y RLS
            </p>
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="relative z-10 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-code-input"
              className="text-xs font-bold uppercase tracking-wider text-zinc-400 block"
            >
              Código único de verificación
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="admin-code-input"
                type={showCode ? 'text' : 'password'}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError('');
                }}
                autoFocus
                autoComplete="current-password"
                required
                placeholder="Ingresa el código de acceso"
                className="w-full h-11 pl-10 pr-11 rounded-2xl text-sm font-semibold tracking-wider border border-white/18 bg-black/55 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#ff1f32]/70"
              />
              <button
                type="button"
                onClick={() => setShowCode((s) => !s)}
                className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                aria-label={showCode ? 'Ocultar código' : 'Mostrar código'}
              >
                {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
            disabled={submitting}
            className="w-full cn-btn-crimson cursor-pointer disabled:opacity-60 h-11 rounded-2xl text-sm font-bold text-white border border-white/20 inline-flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Verificando...' : 'Ingresar al Panel'}</span>
          </button>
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
