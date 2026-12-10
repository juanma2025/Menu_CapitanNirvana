import { Heart } from 'lucide-react';
import type { MenuCategory, MenuItem } from '../../types';
import { formatCOP } from '../../utils/formatters';
import { MenuItemBadges, MenuItemTitle } from './MenuBadges';

interface CartaRockListProps {
  category: MenuCategory;
  items: MenuItem[];
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  onOpenItem: (id: string) => void;
}

export function CartaRockList({
  category,
  items,
  favorites,
  onToggleFavorite,
  onOpenItem,
}: CartaRockListProps) {
  // Group by optional subcategory while preserving order
  const subGroups: { title: string; items: MenuItem[] }[] = [];
  for (const item of items) {
    const key = item.subcat ?? '';
    let group = subGroups.find((g) => g.title === key);
    if (!group) {
      group = { title: key, items: [] };
      subGroups.push(group);
    }
    group.items.push(item);
  }

  return (
    <div className="space-y-5">
      {subGroups.map((sg) => (
        <div key={sg.title || category.id} className="cn-card rounded-3xl p-4 sm:p-6 space-y-1">
          {sg.title || category.colHeaders ? (
            <div className="relative z-10 flex items-center justify-between gap-2 pb-3 mb-2 border-b border-white/15">
              <h3 className="font-rock text-lg tracking-wider text-yellow-300">
                {sg.title || category.name}
              </h3>
              {category.colHeaders ? (
                <div className="hidden sm:flex items-center gap-5 text-xs font-extrabold uppercase tracking-wider">
                  <span className="w-28 text-right text-zinc-200">
                    {category.colHeaders[0]}
                  </span>
                  <span className="w-32 text-right text-red-400">
                    {category.colHeaders[1]}
                  </span>
                </div>
              ) : null}
            </div>
          ) : null}

          <div
            className={`relative z-10 grid grid-cols-1 ${
              category.colHeaders ? 'lg:grid-cols-1' : 'lg:grid-cols-2'
            } gap-x-8 gap-y-1`}
          >
            {sg.items.map((item) => {
              const isFav = favorites.has(item.id);
              const isSoldOut = item.status === 'sold_out';
              const hasDualCols =
                Boolean(category.colHeaders) &&
                Boolean(item.variants) &&
                item.variants!.length === 2;

              return (
                <div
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
                  className={`group rounded-2xl px-3 py-3 -mx-2 hover:bg-white/[0.06] transition-colors cursor-pointer border border-transparent hover:border-white/15 ${
                    isSoldOut ? 'opacity-55' : ''
                  }`}
                >
                  <div className="flex items-baseline gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item.id);
                      }}
                      className="cn-press cursor-pointer mr-1 shrink-0 p-0.5 rounded-full focus-visible:outline-none"
                      aria-label={isFav ? `Quitar ${item.name} de guardados` : `Guardar ${item.name}`}
                    >
                      <Heart
                        className={`w-4 h-4 transition-colors ${
                          isFav
                            ? 'text-[#ff2e3f] fill-[#ff2e3f]'
                            : 'text-zinc-500 group-hover:text-zinc-300'
                        }`}
                      />
                    </button>

                    <span className="font-rock text-base sm:text-lg text-white tracking-wide leading-snug group-hover:text-red-300 transition-colors">
                      <MenuItemTitle item={item} />
                    </span>

                    <span className="cn-dot-leader hidden sm:block" aria-hidden="true" />

                    {/* Pure White AAA Prices */}
                    <div className="ml-auto sm:ml-0 shrink-0">
                      {hasDualCols && item.variants ? (
                        <div className="flex items-center gap-3 sm:gap-5">
                          <div className="text-right sm:w-28">
                            <span className="sm:hidden block text-[11px] font-semibold text-zinc-400">
                              {item.variants[0].label}
                            </span>
                            <span className="text-base sm:text-lg cn-price-white">
                              {formatCOP(item.variants[0].price)}
                            </span>
                          </div>
                          <div className="text-right sm:w-32">
                            <span className="sm:hidden block text-[11px] font-semibold text-red-400">
                              {item.variants[1].label}
                            </span>
                            <span className="text-base sm:text-lg cn-price-white px-2 py-0.5 rounded-lg bg-red-600/22 border border-red-500/35">
                              {formatCOP(item.variants[1].price)}
                            </span>
                          </div>
                        </div>
                      ) : item.variants && item.variants.length > 1 ? (
                        <div className="flex flex-col items-end gap-1">
                          {item.variants.map((v) => (
                            <div
                              key={v.label}
                              className="text-sm sm:text-base whitespace-nowrap flex items-center gap-2"
                            >
                              <span className="text-[11px] font-bold uppercase tracking-wide text-red-400">
                                {v.label}
                              </span>
                              <span className="cn-price-white">{formatCOP(v.price)}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-lg sm:text-xl cn-price-white whitespace-nowrap">
                          {item.customPriceLabel ? item.customPriceLabel : formatCOP(item.price)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pl-7 mt-1.5 space-y-1.5">
                    <MenuItemBadges item={item} />
                    <p className="text-xs leading-relaxed text-zinc-300">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
