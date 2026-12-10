import { ArrowUp, Disc3 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppleGlassGrid } from '../components/menu/AppleGlassGrid';
import { CartaRockList } from '../components/menu/CartaRockList';
import { CategoryRibbonGlass } from '../components/menu/CategoryRibbonGlass';
import { FiltersSheet } from '../components/menu/FiltersSheet';
import { SlimMenuBar } from '../components/menu/SlimMenuBar';
import { useApp } from '../context/AppContext';
import type { MenuLayoutMode, MenuTag, MenuWorld } from '../types';
import { normalizeText } from '../utils/formatters';

export function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, items, favorites, toggleFavorite, openItemDetail, flashIsland } = useApp();

  const [layout, setLayout] = useState<MenuLayoutMode>('carta');
  const [world, setWorld] = useState<'all' | MenuWorld>('all');
  const [tag, setTag] = useState<'all' | MenuTag | 'fav'>('all');
  const [search, setSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [activeSpyCatId, setActiveSpyCatId] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Derive active category filter directly from URL query param (?cat=...)
  const rawCatParam = searchParams.get('cat');
  const categoryFilter =
    rawCatParam && categories.some((c) => c.id === rawCatParam) ? rawCatParam : 'all';

  const visibleCategories = useMemo(
    () => categories.filter((c) => world === 'all' || c.world === world),
    [categories, world]
  );

  const filteredItems = useMemo(() => {
    const q = normalizeText(search);
    return items.filter((item) => {
      if (item.status === 'hidden') return false;
      const cat = categories.find((c) => c.id === item.cat);
      if (!cat) return false;
      if (world !== 'all' && cat.world !== world) return false;
      if (categoryFilter !== 'all' && item.cat !== categoryFilter) return false;
      if (tag === 'fav') {
        if (!favorites.has(item.id)) return false;
      } else if (tag !== 'all') {
        if (!item.tags.includes(tag)) return false;
      }
      if (q) {
        const hay = normalizeText(
          `${item.name} ${item.desc} ${cat.name} ${item.subcat ?? ''} ${item.badge ?? ''}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, categories, world, categoryFilter, tag, favorites, search]);

  const groupedSections = useMemo(() => {
    return visibleCategories
      .map((category) => ({
        category,
        items: filteredItems.filter((item) => item.cat === category.id),
      }))
      .filter((section) => section.items.length > 0);
  }, [visibleCategories, filteredItems]);

  // Automatic Scroll-Spy when viewing all categories
  useEffect(() => {
    if (categoryFilter !== 'all' || groupedSections.length === 0) {
      return;
    }

    const elements = groupedSections
      .map((s) => document.getElementById(`cat-${s.category.id}`))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 48) {
          setActiveSpyCatId(null);
          return;
        }
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const catId = visible[0].target.getAttribute('data-cat-id');
          if (catId) setActiveSpyCatId(catId);
        }
      },
      {
        rootMargin: '-175px 0px -65% 0px',
        threshold: 0,
      }
    );

    const onScrollTopReset = () => {
      if (window.scrollY < 48) setActiveSpyCatId(null);
    };
    window.addEventListener('scroll', onScrollTopReset, { passive: true });
    elements.forEach((el) => observer.observe(el));
    return () => {
      window.removeEventListener('scroll', onScrollTopReset);
      observer.disconnect();
    };
  }, [categoryFilter, groupedSections]);

  // Back-to-top visibility on deep scroll
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const effectiveSpyCatId =
    categoryFilter === 'all' && groupedSections.length > 0 ? activeSpyCatId : null;

  const handleSelectCategoryPill = useCallback(
    (catId: string) => {
      if (catId === 'all') {
        setActiveSpyCatId(null);
        if (searchParams.has('cat')) {
          setSearchParams({}, { replace: true });
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // If currently showing all categories and the section is rendered, smooth scroll to it (scroll-spy UX)
      const targetEl = document.getElementById(`cat-${catId}`);
      if (categoryFilter === 'all' && targetEl) {
        setActiveSpyCatId(catId);
        const topOffset = targetEl.getBoundingClientRect().top + window.scrollY - 176;
        window.scrollTo({ top: Math.max(0, topOffset), behavior: 'smooth' });
        const catObj = categories.find((c) => c.id === catId);
        if (catObj) flashIsland(`Sección: ${catObj.name}`, 'CARTA');
        return;
      }

      // Otherwise filter straight to that category via query param
      setSearchParams({ cat: catId }, { replace: true });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [categoryFilter, categories, flashIsland, searchParams, setSearchParams]
  );

  const handleLayoutChange = useCallback(
    (mode: MenuLayoutMode) => {
      setLayout(mode);
      flashIsland(
        mode === 'carta'
          ? 'Vista Carta Rock (estilo original PDF)'
          : 'Vista Tarjetas Liquid Glass',
        'VISTA'
      );
    },
    [flashIsland]
  );

  const handleWorldChange = useCallback(
    (nextWorld: 'all' | MenuWorld) => {
      setWorld(nextWorld);
      if (searchParams.has('cat')) {
        setSearchParams({}, { replace: true });
      }
    },
    [searchParams, setSearchParams]
  );

  const handleResetAll = useCallback(() => {
    setWorld('all');
    setTag('all');
    setSearch('');
    setActiveSpyCatId(null);
    if (searchParams.has('cat')) {
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  return (
    <div className="relative z-10">
      {/* Ultra-slim Sticky Bar — Zero Hero Bloat for Instant QR Access */}
      <SlimMenuBar
        search={search}
        onSearchChange={setSearch}
        layout={layout}
        onLayoutChange={handleLayoutChange}
        world={world}
        tag={tag}
        categoryFilter={categoryFilter}
        activeSpyCatId={effectiveSpyCatId}
        visibleCategories={visibleCategories}
        resultsCount={filteredItems.length}
        onSelectCategoryPill={handleSelectCategoryPill}
        onOpenFilters={() => setFiltersOpen(true)}
        onDismissWorld={() => setWorld('all')}
        onDismissTag={() => setTag('all')}
        onDismissCategory={() => {
          if (searchParams.has('cat')) setSearchParams({}, { replace: true });
        }}
        onResetAll={handleResetAll}
      />

      {/* Immediate Menu Content (< 1s to first dish) */}
      <main
        className="max-w-7xl mx-auto px-3 sm:px-6 pt-5 sm:pt-7 pb-12 space-y-9 min-h-[55vh]"
        aria-live="polite"
      >
        {groupedSections.length === 0 ? (
          <div className="cn-card rounded-3xl p-10 text-center space-y-3.5 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-red-600/20 border border-red-500/35 text-[#ff2e3f] flex items-center justify-center mx-auto">
              <Disc3 className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-rock text-2xl text-white tracking-wide">
              SIN RESULTADOS EN LA CARTA
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              No encontramos platos o bebidas con esos filtros. Prueba buscando otro nombre o
              ingrediente.
            </p>
            <button
              type="button"
              onClick={handleResetAll}
              className="cn-btn-crimson cursor-pointer px-6 py-2.5 rounded-full text-xs font-bold text-white border border-white/20"
            >
              Mostrar toda la carta
            </button>
          </div>
        ) : (
          groupedSections.map(({ category, items: catItems }) => (
            <section
              key={category.id}
              id={`cat-${category.id}`}
              data-cat-id={category.id}
              className="space-y-4 scroll-mt-44"
            >
              <CategoryRibbonGlass category={category} itemCount={catItems.length} />

              {layout === 'carta' ? (
                <CartaRockList
                  category={category}
                  items={catItems}
                  favorites={favorites}
                  onToggleFavorite={toggleFavorite}
                  onOpenItem={openItemDetail}
                />
              ) : (
                <AppleGlassGrid
                  category={category}
                  items={catItems}
                  favorites={favorites}
                  onToggleFavorite={toggleFavorite}
                  onOpenItem={openItemDetail}
                />
              )}
            </section>
          ))
        )}
      </main>

      {/* Filters Apple Bottom Sheet */}
      <FiltersSheet
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        world={world}
        onWorldChange={handleWorldChange}
        layout={layout}
        onLayoutChange={handleLayoutChange}
        tag={tag}
        onTagChange={setTag}
        favoritesCount={favorites.size}
        matchesCount={filteredItems.length}
        onReset={handleResetAll}
      />

      {/* Discreet Floating Back-to-Top Button */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Volver arriba"
        className={`fixed bottom-5 right-5 z-30 cn-press cursor-pointer w-11 h-11 rounded-full cn-glass-strong border border-white/22 text-white flex items-center justify-center shadow-2xl transition-all duration-300 ${
          showBackToTop
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : 'translate-y-16 opacity-0 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );
}
