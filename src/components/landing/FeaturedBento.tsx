import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Beer,
  Flame,
  Sparkles,
  Star,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import type { FeaturedHighlight } from '../../types';
import { AcdcBoltIcon } from '../icons/RockIcons';
import { APPLE_EASE_OUT } from '../../utils/appleMotion';

const TONE_CLASSES: Record<FeaturedHighlight['tagTone'], string> = {
  red: 'bg-red-600/25 text-red-200 border-red-500/40',
  amber: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
  teal: 'bg-teal-500/20 text-teal-200 border-teal-400/35',
  gold: 'bg-yellow-400/20 text-yellow-200 border-yellow-400/35',
  rose: 'bg-rose-500/20 text-rose-200 border-rose-400/35',
};

function HighlightTagIcon({ categoryId }: { categoryId: string }) {
  switch (categoryId) {
    case 'tostones':
      return <Zap className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'heladeria':
      return <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'hamburguesas':
    case 'parrilla':
      return <Flame className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'cervezas-licor':
    case 'cervezas':
    case 'cocteles':
      return <Beer className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'infantil':
      return <Star className="w-3.5 h-3.5" aria-hidden="true" />;
    default:
      return <UtensilsCrossed className="w-3.5 h-3.5" aria-hidden="true" />;
  }
}

export function FeaturedBento() {
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const { siteConfig, items, categories, flashIsland } = useApp();

  const visibleItemCount = items.filter((item) => item.status !== 'hidden').length;

  const handleJump = (highlight: FeaturedHighlight) => {
    const cat = categories.find((c) => c.id === highlight.categoryId);
    flashIsland(`Sección: ${cat?.name ?? highlight.title}`, 'CARTA');
    navigate(`/carta?cat=${encodeURIComponent(highlight.categoryId)}`);
  };

  return (
    <section id="imperdibles" className="space-y-6 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-rock text-3xl sm:text-4xl text-white tracking-wide leading-tight">
            LOS 6 IMPERDIBLES DEL ESCENARIO
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            Clásicos de la casa y novedades directas a la mesa
          </p>
        </div>

        <Link
          to="/carta"
          className="cn-press cursor-pointer inline-flex items-center gap-2 text-xs font-bold text-zinc-200 hover:text-white px-4 py-2.5 rounded-full border border-white/18 bg-white/[0.06] hover:bg-white/[0.11] transition-colors"
        >
          <span>Ver las {visibleItemCount} referencias</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {siteConfig.featuredHighlights.map((hl, index) => (
          <motion.button
            key={hl.id}
            type="button"
            onClick={() => handleJump(hl)}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
            whileInView={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{
              duration: prefersReduced ? 0.2 : 0.46,
              delay: prefersReduced ? 0 : Math.min(index * 0.045, 0.22),
              ease: APPLE_EASE_OUT,
            }}
            className="cn-card cn-card-interactive cn-headliner cursor-pointer rounded-3xl p-6 text-left flex flex-col justify-between min-h-[208px] group"
            style={{
              boxShadow: `inset 0 2px 0 ${hl.accentColor}, 0 24px 54px rgba(0, 0, 0, 0.56)`,
            }}
          >
            {/* Optional real photo background with optical dark scrim */}
            {hl.imageUrl ? (
              <div className="absolute inset-0 z-0 pointer-events-none">
                <img
                  src={hl.imageUrl}
                  alt={hl.title}
                  loading="lazy"
                  className="w-full h-full object-cover opacity-35 group-hover:opacity-45 group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07070b] via-[#07070b]/80 to-[#07070b]/45" />
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-2 relative z-10 w-full">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase border ${TONE_CLASSES[hl.tagTone]}`}
              >
                <HighlightTagIcon categoryId={hl.categoryId} />
                <span>{hl.eyebrowTag}</span>
              </span>
              <span className="text-base sm:text-lg cn-price-white tabular-nums shrink-0">
                {hl.priceLabel}
              </span>
            </div>

            <div className="mt-6 relative z-10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-rock text-2xl text-white tracking-wide group-hover:text-red-300 transition-colors inline-flex items-center flex-wrap gap-1">
                  {hl.title.includes('⚡') ? (
                    <>
                      <span>{hl.title.split('⚡')[0]}</span>
                      <AcdcBoltIcon className="w-5 h-5" />
                      <span>{hl.title.split('⚡')[1]}</span>
                    </>
                  ) : (
                    hl.title
                  )}
                </h3>
                <ArrowRight
                  className="w-4 h-4 text-zinc-400 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0"
                  aria-hidden="true"
                />
              </div>
              <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                {hl.description}
              </p>
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
