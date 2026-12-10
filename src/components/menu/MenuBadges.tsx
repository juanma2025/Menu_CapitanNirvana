import { Leaf, Sparkles, Tag } from 'lucide-react';
import type { MenuItem } from '../../types';
import { AcdcBoltIcon, ChiliIcon, StonesTongueIcon } from '../icons/RockIcons';

export function MenuItemTitle({ item }: { item: MenuItem }) {
  const renderName = () => {
    if (item.acdc && item.name.includes('⚡')) {
      const [before, after] = item.name.split('⚡');
      return (
        <>
          {before}
          <AcdcBoltIcon className="w-4 h-4 mx-0.5" />
          {after}
        </>
      );
    }
    return item.name;
  };

  return (
    <span className="inline-flex items-center flex-wrap gap-1">
      <span>{renderName()}</span>
      {item.stones ? <StonesTongueIcon className="w-4 h-4 ml-0.5 shrink-0" /> : null}
      {item.chili ? <ChiliIcon className="w-4 h-4 ml-0.5 shrink-0" /> : null}
    </span>
  );
}

export function MenuItemBadges({ item }: { item: MenuItem }) {
  const isSoldOut = item.status === 'sold_out';
  const hasAny =
    isSoldOut ||
    item.tags.includes('new') ||
    item.tags.includes('promo') ||
    item.tags.includes('veggie') ||
    Boolean(item.badge);

  if (!hasAny) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {isSoldOut ? (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-zinc-700/70 text-zinc-200 border border-white/15">
          Agotado hoy
        </span>
      ) : null}
      {item.tags.includes('new') ? (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-yellow-400/18 text-yellow-300 border border-yellow-400/30">
          <Sparkles className="w-3 h-3" aria-hidden="true" />
          <span>(nuevo producto)</span>
        </span>
      ) : null}
      {item.tags.includes('promo') ? (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-red-600/25 text-red-200 border border-red-500/40">
          <Tag className="w-3 h-3" aria-hidden="true" />
          <span>PROMO</span>
        </span>
      ) : null}
      {item.tags.includes('veggie') ? (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/16 text-emerald-300 border border-emerald-400/30">
          <Leaf className="w-3 h-3" aria-hidden="true" />
          <span>Veggie</span>
        </span>
      ) : null}
      {item.badge ? (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-400/25">
          {item.badge}
        </span>
      ) : null}
    </div>
  );
}
