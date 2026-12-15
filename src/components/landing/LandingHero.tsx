import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import { APPLE_EASE_OUT, supportsDesktopDepthBlur } from '../../utils/appleMotion';

export function LandingHero() {
  const { siteConfig, openReservationsDrawer, flashIsland } = useApp();
  const prefersReduced = useReducedMotion();

  const isDesktopPointer = supportsDesktopDepthBlur();

  const fadeUp = (delay: number, y = 14, duration = 0.5) =>
    prefersReduced
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { duration: 0.2, delay: Math.min(delay, 0.08), ease: 'easeOut' as const },
        }
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration, delay, ease: APPLE_EASE_OUT },
        };

  return (
    <section className="cn-hero-stage cn-hero-apple-enter rounded-3xl px-5 py-10 sm:px-10 sm:py-16 lg:py-20 text-center flex flex-col items-center justify-center min-h-[72vh] relative">
      <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center space-y-6">
        {/* Sober brand label — zero decorative pulse */}
        <motion.div
          {...fadeUp(0.05, 10, 0.44)}
          className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold tracking-[0.16em] uppercase border border-white/14 bg-black/45 text-zinc-200"
        >
          Gastrobar Capitán Nirvana
        </motion.div>

        {/* Official Capitán Nirvana Emblem — Apple Optical Lens Focus-In */}
        <div className="relative">
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.84 }}
            animate={prefersReduced ? { opacity: 0.58 } : { opacity: 0.58, scale: 1 }}
            transition={{
              duration: prefersReduced ? 0.2 : 0.72,
              delay: prefersReduced ? 0 : 0.08,
              ease: APPLE_EASE_OUT,
            }}
            className="cn-logo-halo"
            aria-hidden="true"
          />
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.91,
                    y: 14,
                    ...(isDesktopPointer ? { filter: 'blur(8px)' } : {}),
                  }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    ...(isDesktopPointer ? { filter: 'blur(0px)' } : {}),
                    transitionEnd: { filter: 'none', transform: 'none' },
                  }
            }
            transition={{
              duration: prefersReduced ? 0.22 : 0.6,
              delay: prefersReduced ? 0 : 0.1,
              ease: APPLE_EASE_OUT,
            }}
            className="cn-hero-logo-frame w-44 sm:w-52 md:w-56 rounded-3xl p-2.5 overflow-hidden"
          >
            <img
              src={siteConfig.logoUrl}
              alt="Capitán Nirvana Bar Restaurante Pasto"
              className="w-full h-auto block rounded-2xl select-none"
            />
          </motion.div>
        </div>

        {/* Display Headline + Single-Line Descriptor — Apple Keynote Masked Reveal */}
        <div className="space-y-3">
          <motion.h1
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 18, clipPath: 'inset(0% 0% 32% 0%)' }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    y: 0,
                    clipPath: 'inset(0% 0% 0% 0%)',
                    transitionEnd: { clipPath: 'none' },
                  }
            }
            transition={{
              duration: prefersReduced ? 0.22 : 0.56,
              delay: prefersReduced ? 0 : 0.17,
              ease: APPLE_EASE_OUT,
            }}
            className="font-rock text-4xl sm:text-6xl leading-[1.02] tracking-wider text-white text-balance"
          >
            ALIMÉNTATE CON <span className="text-[#ff2e3f]">ROCK</span>{' '}
            <span className="text-zinc-400 text-2xl sm:text-4xl align-middle">AND</span>{' '}
            ROLL
          </motion.h1>
          <motion.p
            {...fadeUp(0.24, 12, 0.48)}
            className="text-xs sm:text-base text-zinc-300 tracking-wide max-w-xl mx-auto"
          >
            Tostones · Parrilla · Burgers · Coctelería · Cervezas Artesanales · Heladería
          </motion.p>
        </div>

        {/* ONLY 2 Primary CTAs as specified */}
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: prefersReduced ? 0.2 : 0.5,
            delay: prefersReduced ? 0 : 0.3,
            ease: APPLE_EASE_OUT,
          }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto pt-2"
        >
          <Link
            to="/carta"
            onClick={() => flashIsland('Carta Digital completa', 'CARTA')}
            className="group w-full sm:w-auto cn-press cursor-pointer h-12 px-8 rounded-full text-sm font-extrabold text-zinc-950 bg-white hover:bg-zinc-100 flex items-center justify-center gap-2 shadow-2xl"
          >
            <span>Explorar Carta</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>

          <button
            type="button"
            onClick={() => openReservationsDrawer('new')}
            className="w-full sm:w-auto cn-btn-crimson cursor-pointer h-12 px-8 rounded-full text-sm font-bold text-white border border-red-400/35 flex items-center justify-center gap-2"
          >
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
            <span>Reservar Mesa</span>
          </button>
        </motion.div>

        {/* Quiet Venue Hint */}
        <motion.div
          {...fadeUp(0.36, 8, 0.44)}
          className="pt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-zinc-400"
        >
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
        </motion.div>
      </div>

      <motion.a
        href="#imperdibles"
        {...fadeUp(0.42, 8, 0.42)}
        className="relative z-10 mt-8 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer group"
      >
        <span>Descubre los imperdibles</span>
        <ArrowDown
          className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:translate-y-0.5"
          aria-hidden="true"
        />
      </motion.a>
    </section>
  );
}
