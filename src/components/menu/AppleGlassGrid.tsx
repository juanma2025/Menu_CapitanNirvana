import { motion } from 'framer-motion';
import { ArrowRight, Heart } from 'lucide-react';
import { useState } from 'react';
import type { MenuCategory, MenuItem } from '../../types';
import { formatCOP } from '../../utils/formatters';
import { MenuItemBadges, MenuItemTitle } from './MenuBadges';

interface AppleGlassGridProps {
  category: MenuCategory;
  items: MenuItem[];
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  onOpenItem: (id: string) => void;
}

export function AppleGlassGrid({
  category,
  items,
  favorites,
  onToggleFavorite,
  onOpenItem,
}: AppleGlassGridProps) {
  const [variantSelections, setVariantSelections] = useState<Record<string, number>>({});

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
      {items.map((item) => {
        const isFav = favorites.has(item.id);
        const isSoldOut = item.status === 'sold_out';
        const activeIdx = variantSelections[item.id] ?? 0;
        const activeVariant =
          item.variants && item.variants.length > 0
            ? item.variants[activeIdx] ?? item.variants[0]
            : null;
        const displayPrice = item.customPriceLabel
          ? item.customPriceLabel
          : formatCOP(activeVariant ? activeVariant.price : item.price);

        return (
          <article
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => onOpenItem(item.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenItem(item.id);
              }
            }}
            className={`cn-card cn-card-interactive rounded-3xl flex flex-col justify-between cursor-pointer group ${
              isSoldOut ? 'opacity-60' : ''
            }`}
          >
            {/* Optional Real Product Photo Header */}
            {item.imageUrl ? (
              <div className="relative h-40 w-full overflow-hidden border-b border-white/12">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08080d] via-transparent to-black/25" />
              </div>
            ) : null}

            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5 relative z-10">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {item.subcat ? (
                      <div
                        className="text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: category.ribbon }}
                      >
                        {item.subcat}
                      </div>
                    ) : null}
                    <h3 className="font-rock text-lg tracking-wide leading-snug text-white group-hover:text-red-300 transition-colors mt-0.5">
                      <MenuItemTitle item={item} />
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(item.id);
                    }}
                    className={`cn-press cursor-pointer w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                      isFav
                        ? 'bg-red-500/18 border-red-500/45 text-[#ff2e3f]'
                        : 'bg-white/[0.07] border-white/15 text-zinc-400 hover:text-white'
                    }`}
                    aria-label={isFav ? `Quitar ${item.name} de guardados` : `Guardar ${item.name}`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <MenuItemBadges item={item} />

                <p className="text-xs leading-relaxed text-zinc-300 line-clamp-3">
                  {item.desc}
                </p>

                {/* Quick Presentation Switcher */}
                {item.variants && item.variants.length > 1 ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="grid grid-cols-2 gap-1.5 p-1 rounded-xl border border-white/14 bg-white/[0.06] mt-2"
                  >
                    {item.variants.map((v, vIdx) => {
                      const selected = vIdx === activeIdx;
                      return (
                        <button
                          key={v.label}
                          type="button"
                          onClick={() =>
                            setVariantSelections((prev) => ({
                              ...prev,
                              [item.id]: vIdx,
                            }))
                          }
                          className={`cn-press cursor-pointer px-2 py-1.5 rounded-lg text-xs font-bold transition-all truncate ${
                            selected
                              ? 'bg-white text-zinc-950 shadow-sm'
                              : 'text-zinc-300 hover:text-white'
                          }`}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/12">
                <motion.div
                  key={`${item.id}-${displayPrice}`}
                  initial={{ scale: 0.94, opacity: 0.65 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  className="text-xl cn-price-white"
                >
                  {displayPrice}
                </motion.div>

                <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full border border-white/14 bg-white/[0.06] text-zinc-200 group-hover:text-white group-hover:border-white/28 transition-colors">
                  <span>Ver detalle</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
