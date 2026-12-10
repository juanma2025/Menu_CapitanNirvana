import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export function LandingHero() {
  const { siteConfig, openReservationsDrawer, flashIsland } = useApp();

  return (
    <section className="cn-hero-stage rounded-3xl px-5 py-10 sm:px-10 sm:py-16 lg:py-20 text-center flex flex-col items-center justify-center min-h-[72vh] relative">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-2xl mx-auto flex flex-col items-center space-y-6"
      >
        {/* Pinned brief heritage pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold tracking-widest uppercase border border-white/15 bg-black/50 text-zinc-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#ff1f32] shadow-[0_0_8px_#ff1f32] animate-pulse" />
          <span>EST. 2006 · PASTO · BAR RESTAURANTE</span>
        </div>

        {/* Official Capitán Nirvana Emblem */}
        <div className="relative">
          <div className="cn-logo-halo" aria-hidden="true" />
          <div className="cn-hero-logo-frame w-44 sm:w-52 md:w-56 rounded-3xl p-2.5 overflow-hidden">
            <img
              src={siteConfig.logoUrl}
              alt="Capitán Nirvana Bar Restaurante Pasto"
              className="w-full h-auto block rounded-2xl select-none"
            />
          </div>
        </div>

        {/* Display Headline + Single-Line Descriptor */}
        <div className="space-y-3">
          <h1 className="font-rock text-4xl sm:text-6xl leading-[1.02] tracking-wider text-white text-balance">
            ALIMÉNTATE CON <span className="text-[#ff2e3f]">ROCK</span>{' '}
            <span className="text-zinc-400 text-2xl sm:text-4xl align-middle">AND</span>{' '}
            ROLL
          </h1>
          <p className="text-xs sm:text-base text-zinc-300 tracking-wide max-w-xl mx-auto">
            Tostones · Parrilla · Burgers · Coctelería · Cervezas Artesanales · Heladería
          </p>
        </div>

        {/* ONLY 2 Primary CTAs as specified */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto pt-2">
          <Link
            to="/carta"
            onClick={() => flashIsland('Carta Digital completa', 'CARTA')}
            className="w-full sm:w-auto cn-press cursor-pointer h-12 px-8 rounded-full text-sm font-extrabold text-zinc-950 bg-white hover:bg-zinc-100 flex items-center justify-center gap-2 shadow-2xl"
          >
            <span>Explorar Carta</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => openReservationsDrawer('new')}
            className="w-full sm:w-auto cn-btn-crimson cursor-pointer h-12 px-8 rounded-full text-sm font-bold text-white border border-red-400/35 flex items-center justify-center gap-2"
          >
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
            <span>Reservar Mesa</span>
          </button>
        </div>

        {/* Quiet Venue Hint */}
        <div className="pt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-zinc-400">
          <span>
            {siteConfig.address} · {siteConfig.localInfo.split(',')[0]}
          </span>
          <span className="opacity-40" aria-hidden="true">
            •
          </span>
          <a
            href={siteConfig.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tabular-nums text-zinc-200 hover:text-white font-semibold transition-colors"
          >
            WhatsApp {siteConfig.whatsapp}
          </a>
        </div>
      </motion.div>

      <a
        href="#imperdibles"
        className="relative z-10 mt-8 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer"
      >
        <span>Descubre los imperdibles</span>
        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
      </a>
    </section>
  );
}
