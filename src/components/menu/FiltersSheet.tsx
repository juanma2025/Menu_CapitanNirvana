import { AnimatePresence, motion } from 'framer-motion';
import {
  Beer,
  Flame,
  Heart,
  IceCreamCone,
  LayoutGrid,
  Leaf,
  ScrollText,
  Sparkles,
  Tag,
  UtensilsCrossed,
  X,
  Zap,
} from 'lucide-react';
import { useEffect } from 'react';
import type { MenuLayoutMode, MenuTag, MenuWorld } from '../../types';
import { ChiliIcon } from '../icons/RockIcons';

interface FiltersSheetProps {
  isOpen: boolean;
  onClose: () => void;
  world: 'all' | MenuWorld;
  onWorldChange: (world: 'all' | MenuWorld) => void;
  layout: MenuLayoutMode;
  onLayoutChange: (layout: MenuLayoutMode) => void;
  tag: 'all' | MenuTag | 'fav';
  onTagChange: (tag: 'all' | MenuTag | 'fav') => void;
  favoritesCount: number;
  matchesCount: number;
  onReset: () => void;
}

const WORLDS: { id: 'all' | MenuWorld; label: string; icon: 'all' | 'comida' | 'bar' | 'heladeria' }[] = [
  { id: 'all', label: 'Toda la Carta', icon: 'all' },
  { id: 'comida', label: 'Comida & Parrilla', icon: 'comida' },
  { id: 'bar', label: 'Bar & Licores', icon: 'bar' },
  { id: 'heladeria', label: 'Heladería & Bebidas', icon: 'heladeria' },
];

export function FiltersSheet({
  isOpen,
  onClose,
  world,
  onWorldChange,
  layout,
  onLayoutChange,
  tag,
  onTagChange,
  favoritesCount,
  matchesCount,
  onReset,
}: FiltersSheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const renderWorldIcon = (id: 'all' | 'comida' | 'bar' | 'heladeria') => {
    switch (id) {
      case 'comida':
        return <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />;
      case 'bar':
        return <Beer className="w-4 h-4 shrink-0" aria-hidden="true" />;
      case 'heladeria':
        return <IceCreamCone className="w-4 h-4 shrink-0" aria-hidden="true" />;
      default:
        return <UtensilsCrossed className="w-4 h-4 shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/72 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Filtros de Carta"
        >
          <motion.div
            initial={{ y: 36, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 28, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="cn-glass-strong border border-white/20 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl max-h-[88dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-rock text-2xl tracking-wide text-white leading-none">
                  FILTROS DE CARTA
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Personaliza cómo exploras el menú
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="cn-press cursor-pointer w-9 h-9 rounded-full border border-white/15 bg-white/[0.07] hover:bg-white/[0.14] text-white flex items-center justify-center"
                aria-label="Cerrar filtros"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Mundos */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Mundos de la carta
              </div>
              <div className="grid grid-cols-2 gap-2">
                {WORLDS.map((w) => {
                  const active = world === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onWorldChange(w.id)}
                      className={`cn-press cursor-pointer py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
                        active
                          ? 'bg-white text-zinc-950 border-transparent shadow-md'
                          : 'bg-white/[0.06] text-zinc-200 border-white/14 hover:bg-white/[0.1]'
                      }`}
                    >
                      {renderWorldIcon(w.icon)}
                      <span className="truncate">{w.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Estilo de lectura */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Estilo de lectura
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onLayoutChange('carta')}
                  className={`cn-press cursor-pointer py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    layout === 'carta'
                      ? 'bg-white text-zinc-950 border-transparent shadow-md'
                      : 'bg-white/[0.06] text-zinc-200 border-white/14 hover:bg-white/[0.1]'
                  }`}
                >
                  <ScrollText className="w-4 h-4" aria-hidden="true" />
                  <span>Carta Rock</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLayoutChange('cards')}
                  className={`cn-press cursor-pointer py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    layout === 'cards'
                      ? 'bg-white text-zinc-950 border-transparent shadow-md'
                      : 'bg-white/[0.06] text-zinc-200 border-white/14 hover:bg-white/[0.1]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                  <span>Tarjetas Glass</span>
                </button>
              </div>
            </div>

            {/* Etiquetas rápidas */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Etiquetas rápidas
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: 'Todos', icon: null },
                    { id: 'new', label: 'Nuevos', icon: <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> },
                    { id: 'specialty', label: 'Especialidad', icon: <Zap className="w-3.5 h-3.5 text-red-400" /> },
                    { id: 'promo', label: 'Promos', icon: <Tag className="w-3.5 h-3.5 text-amber-400" /> },
                    { id: 'spicy', label: 'Picante', icon: <ChiliIcon className="w-3.5 h-3.5" /> },
                    { id: 'veggie', label: 'Veggie', icon: <Leaf className="w-3.5 h-3.5 text-emerald-400" /> },
                    {
                      id: 'fav',
                      label: `Guardados (${favoritesCount})`,
                      icon: <Heart className="w-3.5 h-3.5 text-[#ff2e3f] fill-[#ff2e3f]" />,
                    },
                  ] as const
                ).map((item) => {
                  const active = tag === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onTagChange(item.id)}
                      className={`cn-press cursor-pointer px-3.5 py-2 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 transition-all ${
                        active
                          ? 'bg-white text-zinc-950 border-transparent'
                          : 'bg-white/[0.06] text-zinc-200 border-white/14 hover:bg-white/[0.12]'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center gap-2.5 pt-3 border-t border-white/12">
              <button
                type="button"
                onClick={onReset}
                className="cn-press cursor-pointer h-11 px-4 rounded-full border border-white/16 bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-zinc-200"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 cn-press cursor-pointer h-11 rounded-full text-xs font-extrabold text-zinc-950 bg-white hover:bg-zinc-100 tabular-nums"
              >
                Ver {matchesCount} {matchesCount === 1 ? 'referencia' : 'referencias'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
