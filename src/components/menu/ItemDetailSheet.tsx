import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Heart, X } from 'lucide-react';
import { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCOP } from '../../utils/formatters';
import { MenuItemBadges, MenuItemTitle } from './MenuBadges';

export function ItemDetailSheet() {
  const {
    activeDetailItemId,
    closeItemDetail,
    items,
    categories,
    favorites,
    toggleFavorite,
    openReservationsDrawer,
  } = useApp();

  const item = activeDetailItemId
    ? items.find((i) => i.id === activeDetailItemId) ?? null
    : null;
  const category = item
    ? categories.find((c) => c.id === item.cat) ?? categories[0]
    : null;

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeItemDetail();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, closeItemDetail]);

  const isFav = item ? favorites.has(item.id) : false;

  const handleReserveForDish = () => {
    if (!item) return;
    const note = `Antojo desde la carta: ${item.name}`;
    closeItemDetail();
    openReservationsDrawer('new', note);
  };

  return (
    <AnimatePresence>
      {item && category ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeItemDetail}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={`Detalle de ${item.name}`}
        >
          <motion.div
            initial={{ y: 36, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 28, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="cn-glass-strong border border-white/22 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[90dvh] flex flex-col shadow-2xl"
          >
            {/* PDF Category Ribbon Accent Bar */}
            <div
              className="h-2 w-full shrink-0"
              style={{
                background: `linear-gradient(90deg, ${category.ribbon}, ${category.ribbon2})`,
              }}
            />

            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              {/* Optional Real Product Photo */}
              {item.imageUrl ? (
                <div className="relative h-48 rounded-2xl overflow-hidden border border-white/15">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                </div>
              ) : null}

              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2 min-w-0">
                  <MenuItemBadges item={item} />
                  <h3 className="font-rock text-2xl sm:text-3xl tracking-wide leading-tight text-white">
                    <MenuItemTitle item={item} />
                  </h3>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    {category.name}
                    {item.subcat ? ` · ${item.subcat}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeItemDetail}
                  className="cn-press cursor-pointer w-9 h-9 rounded-full border border-white/16 bg-white/[0.08] hover:bg-white/[0.15] text-white flex items-center justify-center shrink-0"
                  aria-label="Cerrar detalle"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <p className="text-sm leading-relaxed text-zinc-200">{item.desc}</p>

              {/* Variants Table OR Single Pure White Price */}
              {item.variants && item.variants.length > 0 ? (
                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    {item.variantsLabel || 'Presentaciones y Precios (COP)'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {item.variants.map((v) => (
                      <div
                        key={v.label}
                        className="p-3.5 rounded-2xl border border-white/15 bg-white/[0.05] flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-bold text-zinc-200">{v.label}</span>
                        <span className="text-lg cn-price-white">{formatCOP(v.price)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl p-4 border border-white/15 bg-white/[0.05] flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-300">
                    Precio en Carta (COP)
                  </span>
                  <span className="text-2xl sm:text-3xl cn-price-white">
                    {item.customPriceLabel ? item.customPriceLabel : formatCOP(item.price)}
                  </span>
                </div>
              )}

              {/* Flavors / Available Options */}
              {item.options && item.options.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    {item.optionsLabel || 'Opciones disponibles'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.options.map((opt) => (
                      <span
                        key={opt}
                        className="px-3 py-1.5 rounded-full border border-white/15 bg-white/[0.06] text-xs font-semibold text-white"
                      >
                        {opt}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Pure Menu Exploration Actions (NO POS / NO Cart) */}
              <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-white/12">
                <button
                  type="button"
                  onClick={() => toggleFavorite(item.id)}
                  className={`cn-press cursor-pointer h-11 px-4 rounded-full border text-xs font-bold flex items-center gap-2 transition-colors ${
                    isFav
                      ? 'bg-red-500/18 border-red-500/45 text-red-200'
                      : 'bg-white/[0.07] border-white/20 text-white hover:bg-white/[0.13]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${isFav ? 'text-[#ff2e3f] fill-[#ff2e3f]' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isFav ? 'Guardado' : 'Guardar'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReserveForDish}
                  className="flex-1 cn-btn-crimson cursor-pointer h-11 px-5 rounded-full text-xs sm:text-sm font-bold text-white border border-white/20 flex items-center justify-center gap-2"
                >
                  <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Reservar mesa para probarlo</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
