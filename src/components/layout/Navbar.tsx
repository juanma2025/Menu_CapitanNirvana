import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, Disc3 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import { APPLE_SPRING_PILL } from '../../utils/appleMotion';

export function Navbar() {
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const {
    siteConfig,
    activeReservationCount,
    openReservationsDrawer,
    openRoulette,
  } = useApp();

  const isLanding = location.pathname === '/';
  const isMenu = location.pathname.startsWith('/carta');

  return (
    <header className="sticky top-0 z-40 border-b border-white/15 cn-glass">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Official Logo + Apple Segmented Route Switch (Inicio | Carta) */}
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-left min-w-0 cn-press cursor-pointer rounded-xl focus-visible:outline-none"
            aria-label="Ir al inicio de Capitán Nirvana"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 border border-white/18 bg-[#060608] p-0.5 overflow-hidden shadow-lg">
              <img
                src={siteConfig.logoUrl}
                alt="Logo Capitán Nirvana Bar Restaurante"
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div className="min-w-0 hidden sm:block">
              <div className="font-rock text-base sm:text-lg leading-none tracking-wider truncate text-white">
                {siteConfig.brandName}
              </div>
              <p className="text-xs truncate text-zinc-400 mt-0.5">
                Bar Restaurante · Pasto
              </p>
            </div>
          </Link>

          <nav
            className="flex items-center p-1 rounded-full border border-white/15 bg-white/[0.06] shrink-0"
            aria-label="Navegación principal"
          >
            <Link
              to="/"
              aria-current={isLanding ? 'page' : undefined}
              className={`relative cn-press cursor-pointer px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                isLanding ? 'text-zinc-950' : 'text-zinc-300 hover:text-white'
              }`}
            >
              {isLanding ? (
                <motion.span
                  layoutId="cn-nav-active-pill"
                  transition={prefersReduced ? { duration: 0.14 } : APPLE_SPRING_PILL}
                  className="absolute inset-0 rounded-full bg-white shadow-sm"
                  aria-hidden="true"
                />
              ) : null}
              <span className="relative z-10">Inicio</span>
            </Link>
            <Link
              to="/carta"
              aria-current={isMenu ? 'page' : undefined}
              className={`relative cn-press cursor-pointer px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                isMenu ? 'text-zinc-950' : 'text-zinc-300 hover:text-white'
              }`}
            >
              {isMenu ? (
                <motion.span
                  layoutId="cn-nav-active-pill"
                  transition={prefersReduced ? { duration: 0.14 } : APPLE_SPRING_PILL}
                  className="absolute inset-0 rounded-full bg-white shadow-sm"
                  aria-hidden="true"
                />
              ) : null}
              <span className="relative z-10">Carta</span>
            </Link>
          </nav>
        </div>

        {/* Right: Ruleta Rock + Primary Reservas CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={openRoulette}
            className="cn-press cursor-pointer h-10 px-2.5 sm:px-3.5 rounded-full border border-white/16 bg-white/[0.06] hover:bg-white/[0.12] hover:border-white/25 flex items-center gap-1.5 text-xs font-semibold text-white"
            title="Ruleta Rock: ¿No sabes qué elegir?"
            aria-label="Abrir Ruleta Rock"
          >
            <Disc3 className="w-4 h-4 shrink-0 text-[#ff2e3f]" aria-hidden="true" />
            <span className="hidden md:inline">Ruleta Rock</span>
          </button>

          <button
            type="button"
            onClick={() => openReservationsDrawer('new')}
            className="cn-btn-crimson cursor-pointer h-10 px-3.5 sm:px-4 rounded-full flex items-center gap-2 text-xs font-bold text-white border border-white/20"
            aria-label={`Abrir sistema de reservas (${activeReservationCount} activas)`}
          >
            <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Reservas</span>
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-black/35 flex items-center justify-center text-xs font-extrabold tabular-nums">
              {activeReservationCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
