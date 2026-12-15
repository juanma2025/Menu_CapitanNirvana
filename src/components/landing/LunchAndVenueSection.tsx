import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarDays, MapPin, Phone, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '../icons/RockIcons';
import { APPLE_EASE_OUT } from '../../utils/appleMotion';

export function LunchAndVenueSection() {
  const { siteConfig, openReservationsDrawer, flashIsland } = useApp();
  const prefersReduced = useReducedMotion();

  return (
    <motion.section
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
      whileInView={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: prefersReduced ? 0.2 : 0.48, ease: APPLE_EASE_OUT }}
      className="grid grid-cols-1 lg:grid-cols-2 gap-4"
    >
      {/* Card 1: Almuerzos, Tiquetera & Historia desde Junio 2006 */}
      <article className="cn-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-3.5 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide bg-amber-500/15 text-amber-300 border border-amber-400/30">
            <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{siteConfig.lunch.scheduleBadge}</span>
          </span>

          <h2 className="font-rock text-2xl sm:text-3xl text-white tracking-wide">
            {siteConfig.lunch.title}
          </h2>

          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            {siteConfig.lunch.description}
          </p>

          {siteConfig.lunch.dailySpecialNote ? (
            <div className="rounded-2xl px-4 py-3 border border-white/12 bg-black/35 text-xs text-zinc-200 leading-relaxed">
              {siteConfig.lunch.dailySpecialNote}
            </div>
          ) : null}
        </div>

        <div className="relative z-10 flex flex-wrap gap-2.5">
          <Link
            to="/carta?cat=almuerzos"
            onClick={() => flashIsland('Almuerzos & Tiquetera', '12:00 PM')}
            className="cn-press cursor-pointer h-10 px-4 rounded-full text-xs font-bold text-white border border-white/18 bg-white/[0.08] hover:bg-white/[0.14] inline-flex items-center gap-1.5"
          >
            <span>Ver Almuerzos &amp; Tiquetera</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>

          <Link
            to="/carta"
            className="cn-press cursor-pointer h-10 px-4 rounded-full text-xs font-bold text-zinc-300 hover:text-white border border-white/12 inline-flex items-center"
          >
            Ir a la Carta Completa
          </Link>
        </div>
      </article>

      {/* Card 2: Sede C.C. Galerías Local 215 & Contacto */}
      <article className="cn-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-3.5 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide bg-red-600/20 text-red-200 border border-red-500/35">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <span>PASTO, NARIÑO · EST. {siteConfig.established.toUpperCase()}</span>
          </span>

          <h2 className="font-rock text-2xl sm:text-3xl text-white tracking-wide">
            {siteConfig.address}
          </h2>

          <p className="text-sm font-semibold text-zinc-200">
            {siteConfig.localInfo}
          </p>

          <div className="pt-1 flex flex-wrap gap-x-5 gap-y-2.5 text-xs text-zinc-300">
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-bold text-white hover:text-emerald-400 tabular-nums transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4 text-emerald-400" />
              <span>WhatsApp: {siteConfig.whatsapp}</span>
            </a>

            <a
              href={`tel:${siteConfig.phone.replace(/[^0-9+]/g, '')}`}
              className="inline-flex items-center gap-1.5 tabular-nums hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
              <span>Tel: {siteConfig.phone}</span>
            </a>
          </div>

          <div className="flex flex-wrap gap-2 pt-1 text-xs text-zinc-300">
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/12 bg-white/[0.04] hover:border-[#ff1f32]/60 hover:text-white transition-colors cursor-pointer"
            >
              <InstagramIcon className="w-3.5 h-3.5 text-[#ff2e3f]" />
              <span>{siteConfig.instagram}</span>
            </a>
            <a
              href={siteConfig.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/12 bg-white/[0.04] hover:border-[#ff1f32]/60 hover:text-white transition-colors cursor-pointer"
            >
              <FacebookIcon className="w-3.5 h-3.5 text-[#ff2e3f]" />
              <span>{siteConfig.facebook}</span>
            </a>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => openReservationsDrawer('new')}
            className="cn-btn-crimson cursor-pointer h-11 px-6 rounded-full text-xs sm:text-sm font-bold text-white border border-white/20 inline-flex items-center gap-2"
          >
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
            <span>Reservar Mesa Ahora</span>
          </button>

          <a
            href={siteConfig.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cn-press cursor-pointer h-11 px-4 rounded-full text-xs font-bold text-zinc-200 hover:text-white border border-white/15 bg-white/[0.05] inline-flex items-center gap-1.5"
          >
            <MapPin className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            <span>Cómo llegar</span>
          </a>
        </div>
      </article>
    </motion.section>
  );
}
