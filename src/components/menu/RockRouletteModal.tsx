import { AnimatePresence, motion } from 'framer-motion';
import { Beer, Disc3, Flame, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { MenuItem } from '../../types';
import { formatCOP } from '../../utils/formatters';

type SpinMode = 'comida' | 'bar' | 'combo';

interface ComboResult {
  food: MenuItem;
  drink: MenuItem;
}

export function RockRouletteModal() {
  const { isRouletteOpen, closeRoulette, items, categories, openItemDetail } = useApp();

  const [mode, setMode] = useState<SpinMode>('comida');
  const [angle, setAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [singlePick, setSinglePick] = useState<MenuItem | null>(null);
  const [comboPick, setComboPick] = useState<ComboResult | null>(null);

  useEffect(() => {
    if (!isRouletteOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRoulette();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isRouletteOpen, closeRoulette]);

  const getCategory = (catId: string) =>
    categories.find((c) => c.id === catId) ?? categories[0];

  const handleSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setSinglePick(null);
    setComboPick(null);
    setAngle((prev) => prev + 1080 + Math.floor(Math.random() * 360));

    window.setTimeout(() => {
      const availableItems = items.filter(
        (i) => i.status === 'available' && i.price > 0
      );
      const foodPool = availableItems.filter((i) => getCategory(i.cat).world === 'comida');
      const barPool = availableItems.filter(
        (i) => getCategory(i.cat).world === 'bar' || i.cat === 'heladeria'
      );

      if (mode === 'combo' && foodPool.length && barPool.length) {
        const food = foodPool[Math.floor(Math.random() * foodPool.length)];
        const drink = barPool[Math.floor(Math.random() * barPool.length)];
        setComboPick({ food, drink });
      } else {
        const pool = mode === 'comida' ? foodPool : barPool;
        if (pool.length) {
          setSinglePick(pool[Math.floor(Math.random() * pool.length)]);
        }
      }
      setIsSpinning(false);
    }, 1500);
  };

  const handleOpenDetail = (targetId: string) => {
    closeRoulette();
    openItemDetail(targetId);
  };

  return (
    <AnimatePresence>
      {isRouletteOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeRoulette}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Ruleta Rockera"
        >
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="cn-glass-strong border border-white/22 w-full max-w-md rounded-3xl p-6 space-y-5 shadow-2xl text-center"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="text-left">
                <h3 className="font-rock text-2xl tracking-wider leading-none text-white">
                  RULETA ROCKERA
                </h3>
                <p className="text-xs mt-1 text-zinc-400">
                  ¿Indeciso? Gira el vinilo y descubre tu antojo
                </p>
              </div>
              <button
                type="button"
                onClick={closeRoulette}
                className="cn-press cursor-pointer w-9 h-9 rounded-full border border-white/15 bg-white/[0.08] hover:bg-white/[0.15] text-white flex items-center justify-center"
                aria-label="Cerrar ruleta"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Mode Segmented Switch */}
            <div className="grid grid-cols-3 p-1 rounded-2xl border border-white/14 bg-white/[0.06] text-xs font-bold">
              {(
                [
                  { id: 'comida', label: 'Comida', icon: <Flame className="w-3.5 h-3.5" /> },
                  { id: 'bar', label: 'Bar', icon: <Beer className="w-3.5 h-3.5" /> },
                  { id: 'combo', label: 'Maridaje', icon: <Sparkles className="w-3.5 h-3.5" /> },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`cn-press cursor-pointer py-2 rounded-xl inline-flex items-center justify-center gap-1.5 transition-all ${
                    mode === opt.id
                      ? 'bg-white text-zinc-950 shadow-sm'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Interactive Vinyl Disc */}
            <div className="relative mx-auto w-44 h-44 flex items-center justify-center">
              <div
                className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-t-[12px] border-t-amber-400 drop-shadow"
                aria-hidden="true"
              />
              <svg
                className="cn-roulette-wheel w-40 h-40 drop-shadow-2xl"
                style={{ transform: `rotate(${angle}deg)` }}
                viewBox="0 0 160 160"
                aria-hidden="true"
              >
                <circle cx="80" cy="80" r="76" fill="#0d0d12" stroke="#f59e0b" strokeWidth="3" />
                <path d="M80 80 L80 6 A74 74 0 0 1 144 43 Z" fill="rgba(185,28,34,0.68)" />
                <path d="M80 80 L144 43 A74 74 0 0 1 144 117 Z" fill="rgba(245,158,11,0.58)" />
                <path d="M80 80 L144 117 A74 74 0 0 1 80 154 Z" fill="rgba(14,142,157,0.58)" />
                <path d="M80 80 L80 154 A74 74 0 0 1 16 117 Z" fill="rgba(136,27,86,0.62)" />
                <path d="M80 80 L16 117 A74 74 0 0 1 16 43 Z" fill="rgba(135,171,37,0.56)" />
                <path d="M80 80 L16 43 A74 74 0 0 1 80 6 Z" fill="rgba(234,122,18,0.6)" />
                <circle cx="80" cy="80" r="56" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
                <circle cx="80" cy="80" r="38" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
                <circle cx="80" cy="80" r="24" fill="#b91c22" stroke="#facc15" strokeWidth="2" />
                <path d="M83 65l-9 15h7l-2 14 10-16h-7l1-13z" fill="#facc15" />
              </svg>
            </div>

            {/* Result Card */}
            <div className="rounded-2xl p-4 border border-white/15 bg-white/[0.05] text-left space-y-2 min-h-[104px] flex flex-col justify-center">
              {isSpinning ? (
                <p className="text-xs text-center text-yellow-300 font-semibold animate-pulse">
                  Girando el vinilo en el escenario...
                </p>
              ) : comboPick ? (
                <>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-yellow-300">
                    Maridaje Rockero Recomendado
                  </div>
                  <div className="text-sm font-extrabold text-white">
                    {comboPick.food.name} + {comboPick.drink.name}
                  </div>
                  <div className="text-xs text-zinc-300">
                    Precios:{' '}
                    <span className="cn-price-white">{formatCOP(comboPick.food.price)}</span> +{' '}
                    <span className="cn-price-white">{formatCOP(comboPick.drink.price)}</span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(comboPick.food.id)}
                      className="cursor-pointer text-xs font-bold text-red-300 hover:text-white underline underline-offset-4"
                    >
                      Ver plato
                    </button>
                    <span className="text-zinc-600">·</span>
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(comboPick.drink.id)}
                      className="cursor-pointer text-xs font-bold text-amber-300 hover:text-white underline underline-offset-4"
                    >
                      Ver bebida
                    </button>
                  </div>
                </>
              ) : singlePick ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-red-400">
                      {getCategory(singlePick.cat).name}
                    </span>
                    <span className="text-base cn-price-white">
                      {formatCOP(singlePick.price)}
                    </span>
                  </div>
                  <div className="font-rock text-xl tracking-wide text-white">
                    {singlePick.name}
                  </div>
                  <p className="text-xs line-clamp-2 text-zinc-300">{singlePick.desc}</p>
                </>
              ) : (
                <p className="text-xs text-center text-zinc-300 leading-relaxed">
                  Presiona <strong className="text-white">Girar el Vinilo</strong> para elegir qué
                  probar hoy en Capitán Nirvana.
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSpinning}
                onClick={handleSpin}
                className="flex-1 cn-btn-crimson cursor-pointer disabled:opacity-60 h-12 rounded-full text-sm font-bold text-white border border-white/20 inline-flex items-center justify-center gap-2"
              >
                <Disc3
                  className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSpinning ? 'Girando...' : 'Girar el Vinilo'}</span>
              </button>

              {singlePick && !isSpinning ? (
                <button
                  type="button"
                  onClick={() => handleOpenDetail(singlePick.id)}
                  className="cn-press cursor-pointer h-12 px-4 rounded-full text-xs font-extrabold bg-white text-zinc-950 hover:bg-zinc-100"
                >
                  Ver detalle
                </button>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
