import type { MenuCategory } from '../../types';
import { CategoryIcon } from '../icons/RockIcons';

interface CategoryRibbonGlassProps {
  category: MenuCategory;
  itemCount: number;
}

export function CategoryRibbonGlass({ category, itemCount }: CategoryRibbonGlassProps) {
  return (
    <div
      className="cn-ribbon-glass px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3"
      style={{
        background: `linear-gradient(105deg, rgba(12,11,16,0.84) 0%, ${category.ribbon}48 48%, rgba(10,10,14,0.88) 100%)`,
        borderTop: `2.5px solid ${category.ribbon}`,
      }}
    >
      <div className="hidden sm:flex items-center gap-2 text-zinc-200 text-xs font-bold uppercase tracking-widest relative z-10">
        <span style={{ color: category.ribbon }}>
          <CategoryIcon icon={category.icon} className="w-4 h-4" />
        </span>
        <span>CAPITÁN NIRVANA</span>
      </div>

      {/* Centered White-Bordered PDF Plaque */}
      <div
        className="cn-pdf-plaque px-6 py-2 rounded-xl text-center relative z-10"
        style={{
          background: `linear-gradient(135deg, rgba(8,8,12,0.82), ${category.ribbon}55)`,
        }}
      >
        <h2 className="font-rock text-2xl sm:text-3xl leading-none text-white tracking-wider">
          {category.name}
        </h2>
        <p className="text-xs font-semibold text-zinc-200 mt-1">{category.subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 relative z-10">
        {category.id === 'heladeria' ? (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-pink-600/85 text-white border border-white/25 shadow-sm">
            Helado Gourmet Popsy
          </span>
        ) : null}
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-black/50 text-white border border-white/15 tabular-nums">
          {itemCount} {itemCount === 1 ? 'opción' : 'opciones'}
        </span>
      </div>
    </div>
  );
}
