import { LayoutGrid, ScrollText, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { MenuCategory, MenuLayoutMode, MenuTag, MenuWorld } from '../../types';
import { TAG_LABELS, WORLD_LABELS } from '../../utils/formatters';
import { CategoryIcon } from '../icons/RockIcons';

interface SlimMenuBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  layout: MenuLayoutMode;
  onLayoutChange: (mode: MenuLayoutMode) => void;
  world: 'all' | MenuWorld;
  tag: 'all' | MenuTag | 'fav';
  categoryFilter: string;
  activeSpyCatId: string | null;
  visibleCategories: MenuCategory[];
  resultsCount: number;
  onSelectCategoryPill: (catId: string) => void;
  onOpenFilters: () => void;
  onDismissWorld: () => void;
  onDismissTag: () => void;
  onDismissCategory: () => void;
  onResetAll: () => void;
}

export function SlimMenuBar({
  search,
  onSearchChange,
  layout,
  onLayoutChange,
  world,
  tag,
  categoryFilter,
  activeSpyCatId,
  visibleCategories,
  resultsCount,
  onSelectCategoryPill,
  onOpenFilters,
  onDismissWorld,
  onDismissTag,
  onDismissCategory,
  onResetAll,
}: SlimMenuBarProps) {
  const stripRef = useRef<HTMLDivElement | null>(null);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const highlightedId =
    categoryFilter !== 'all' ? categoryFilter : activeSpyCatId ?? 'all';

  // Auto-center active scroll-spy pill inside horizontal category strip
  useEffect(() => {
    const activeEl = pillRefs.current[highlightedId];
    const container = stripRef.current;
    if (!activeEl || !container) return;

    const targetLeft =
      activeEl.offsetLeft - container.clientWidth / 2 + activeEl.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [highlightedId]);

  const activeFilterCount = (world !== 'all' ? 1 : 0) + (tag !== 'all' ? 1 : 0);
  const showActiveBar =
    activeFilterCount > 0 || categoryFilter !== 'all' || Boolean(search.trim());

  const activeCategoryName =
    visibleCategories.find((c) => c.id === categoryFilter)?.name ?? categoryFilter;

  return (
    <section className="sticky top-16 z-30 cn-glass border-b border-white/15 py-2.5 px-3 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-2">
        {/* Row 1: Instant Search + Dual View Switch + Filters Sheet Trigger */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              autoComplete="off"
              aria-label="Buscar plato, cerveza, cóctel o ingrediente"
              placeholder="Buscar plato, cerveza, cóctel o ingrediente..."
              className="w-full h-10 pl-10 pr-9 rounded-full text-xs sm:text-sm border border-white/16 bg-black/55 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#ff1f32]/65 transition-all"
            />
            {search ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="cn-press cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center bg-white/15 hover:bg-white/25 text-white"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* Segmented View Toggle (Carta Rock vs Tarjetas Glass) */}
          <div
            className="hidden sm:flex items-center p-1 rounded-full border border-white/15 bg-white/[0.06] shrink-0"
            role="group"
            aria-label="Estilo de lectura del menú"
          >
            <button
              type="button"
              onClick={() => onLayoutChange('carta')}
              className={`cn-press cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                layout === 'carta'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Carta</span>
            </button>
            <button
              type="button"
              onClick={() => onLayoutChange('cards')}
              className={`cn-press cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                layout === 'cards'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tarjetas</span>
            </button>
          </div>

          {/* Filters Bottom Sheet Button */}
          <button
            type="button"
            onClick={onOpenFilters}
            className="cn-press cursor-pointer h-10 px-3.5 rounded-full border border-white/16 bg-white/[0.07] hover:bg-white/[0.13] flex items-center gap-1.5 text-xs font-bold text-white shrink-0"
            aria-label="Abrir filtros de carta"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#ff2e3f]" aria-hidden="true" />
            <span>Filtros</span>
            {activeFilterCount > 0 ? (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff1f32] text-white text-[11px] inline-flex items-center justify-center font-extrabold tabular-nums">
                {activeFilterCount}
              </span>
            ) : null}
          </button>
        </div>

        {/* Row 2: Horizontal Scrollable Strip of 16 Categories with Auto Scroll-Spy */}
        <div
          ref={stripRef}
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap pb-0.5"
          role="tablist"
          aria-label="Categorías del menú"
        >
          <button
            ref={(el) => {
              pillRefs.current.all = el;
            }}
            type="button"
            role="tab"
            aria-selected={categoryFilter === 'all' && !activeSpyCatId}
            onClick={() => onSelectCategoryPill('all')}
            className="cn-press cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all shrink-0"
            style={
              highlightedId === 'all'
                ? {
                    background: 'linear-gradient(135deg, #c81e27, rgba(15,15,20,0.9))',
                    color: '#ffffff',
                    borderColor: '#ff2e3f',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
                  }
                : {
                    background: 'rgba(255,255,255,0.06)',
                    color: '#d4d4de',
                    borderColor: 'rgba(255,255,255,0.12)',
                  }
            }
          >
            <span>Todas</span>
          </button>

          {visibleCategories.map((cat) => {
            const isActive = highlightedId === cat.id;
            return (
              <button
                key={cat.id}
                ref={(el) => {
                  pillRefs.current[cat.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategoryPill(cat.id)}
                className="cn-press cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all shrink-0"
                style={
                  isActive
                    ? {
                        background: `linear-gradient(135deg, ${cat.ribbon}, rgba(15,15,20,0.88))`,
                        color: '#ffffff',
                        borderColor: cat.ribbon,
                        boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
                      }
                    : {
                        background: 'rgba(255,255,255,0.06)',
                        color: '#d4d4de',
                        borderColor: 'rgba(255,255,255,0.12)',
                      }
                }
              >
                <CategoryIcon icon={cat.icon} className="w-3.5 h-3.5 shrink-0" />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Removable Active Filter Chips Row */}
        {showActiveBar ? (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              {world !== 'all' ? (
                <button
                  type="button"
                  onClick={onDismissWorld}
                  className="cn-press cursor-pointer inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-600/22 text-red-200 border border-red-500/35"
                >
                  <span>{WORLD_LABELS[world]}</span>
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              ) : null}

              {tag !== 'all' ? (
                <button
                  type="button"
                  onClick={onDismissTag}
                  className="cn-press cursor-pointer inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-600/22 text-red-200 border border-red-500/35"
                >
                  <span>{TAG_LABELS[tag]}</span>
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              ) : null}

              {categoryFilter !== 'all' ? (
                <button
                  type="button"
                  onClick={onDismissCategory}
                  className="cn-press cursor-pointer inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-600/22 text-red-200 border border-red-500/35"
                >
                  <span>{activeCategoryName}</span>
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <span className="text-xs font-semibold tabular-nums text-zinc-400">
                {resultsCount} {resultsCount === 1 ? 'referencia' : 'referencias'}
              </span>
              <button
                type="button"
                onClick={onResetAll}
                className="cursor-pointer text-xs font-bold text-[#ff2e3f] hover:text-red-300 transition-colors"
              >
                Limpiar todo
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
