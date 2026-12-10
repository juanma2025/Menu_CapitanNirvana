import {
  Check,
  Edit3,
  FolderPlus,
  Image as ImageIcon,
  Layers,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import type {
  AvailabilityStatus,
  CategoryIconKey,
  FeaturedHighlight,
  MenuCategory,
  MenuItem,
  MenuTag,
  MenuVariant,
  MenuWorld,
} from '../../types';
import { formatCOP, normalizeText } from '../../utils/formatters';

type SubSection = 'products' | 'categories' | 'landing';

const ALL_TAGS: { id: MenuTag; label: string }[] = [
  { id: 'new', label: 'Nuevo' },
  { id: 'specialty', label: 'Especialidad' },
  { id: 'promo', label: 'Promo' },
  { id: 'spicy', label: 'Picante' },
  { id: 'veggie', label: 'Veggie' },
];

const ICON_OPTIONS: CategoryIconKey[] = [
  'guitar',
  'burger',
  'flame',
  'bolt',
  'chili',
  'plate',
  'star',
  'sun',
  'beer',
  'skull',
  'cocktail',
  'shot',
  'bottle',
  'wine',
  'ice',
  'drink',
];

export function AdminMenuManager() {
  const {
    categories,
    items,
    siteConfig,
    saveItem,
    updateItemStatus,
    deleteItem,
    saveCategory,
    deleteCategory,
    saveSiteConfig,
  } = useApp();

  const [subSection, setSubSection] = useState<SubSection>('products');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AvailabilityStatus>('all');

  // Inline quick price draft state
  const [inlineDrafts, setInlineDrafts] = useState<
    Record<string, { price: string; variants?: string[] }>
  >({});
  const [savedPingId, setSavedPingId] = useState<string | null>(null);

  // Product Editor Modal State
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Category Editor Modal State
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);

  // Landing & Lunch Draft State
  const [highlightsDraft, setHighlightsDraft] = useState<FeaturedHighlight[]>(
    siteConfig.featuredHighlights
  );
  const [lunchDraft, setLunchDraft] = useState(siteConfig.lunch);
  const [landingSaved, setLandingSaved] = useState(false);

  const filteredItems = useMemo(() => {
    const q = normalizeText(search);
    return items.filter((item) => {
      if (catFilter !== 'all' && item.cat !== catFilter) return false;
      const st = item.status ?? 'available';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (q) {
        const hay = normalizeText(`${item.name} ${item.desc} ${item.subcat ?? ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, search, catFilter, statusFilter]);

  const handleQuickPriceSave = async (item: MenuItem) => {
    const draft = inlineDrafts[item.id];
    if (!draft) return;

    let updated: MenuItem;
    if (item.variants && item.variants.length > 0 && draft.variants) {
      const nextVariants: MenuVariant[] = item.variants.map((v, idx) => {
        const parsed = Number(draft.variants?.[idx] ?? v.price);
        return {
          ...v,
          price: Number.isFinite(parsed) && parsed >= 0 ? parsed : v.price,
        };
      });
      updated = {
        ...item,
        price: nextVariants[0]?.price ?? item.price,
        variants: nextVariants,
      };
    } else {
      const parsed = Number(draft.price);
      updated = {
        ...item,
        price: Number.isFinite(parsed) && parsed >= 0 ? parsed : item.price,
      };
    }

    await saveItem(updated);
    setInlineDrafts((prev) => {
      const copy = { ...prev };
      delete copy[item.id];
      return copy;
    });
    setSavedPingId(item.id);
    window.setTimeout(() => setSavedPingId(null), 1600);
  };

  const openNewProductModal = () => {
    setEditingItem({
      id: `item-${Date.now()}`,
      cat: categories[0]?.id ?? 'tostones',
      name: '',
      price: 0,
      tags: [],
      desc: '',
      status: 'available',
    });
  };

  const openNewCategoryModal = () => {
    setEditingCategory({
      id: `cat-${Date.now()}`,
      name: '',
      subtitle: '',
      world: 'comida',
      ribbon: '#b91c22',
      ribbon2: '#7f1d1d',
      icon: 'bolt',
      colHeaders: null,
      order: categories.length + 1,
    });
  };

  const handleSaveLandingConfig = async (e: FormEvent) => {
    e.preventDefault();
    await saveSiteConfig({
      ...siteConfig,
      featuredHighlights: highlightsDraft,
      lunch: lunchDraft,
    });
    setLandingSaved(true);
    window.setTimeout(() => setLandingSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-2xl border border-white/15 bg-white/[0.05]">
          {(
            [
              { id: 'products', label: `Productos (${items.length})`, icon: <Sparkles className="w-3.5 h-3.5" /> },
              { id: 'categories', label: `Categorías (${categories.length})`, icon: <Layers className="w-3.5 h-3.5" /> },
              { id: 'landing', label: 'Landing & Almuerzos', icon: <ImageIcon className="w-3.5 h-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubSection(t.id)}
              className={`cn-press cursor-pointer px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                subSection === t.id
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {subSection === 'products' ? (
          <button
            type="button"
            onClick={openNewProductModal}
            className="cn-btn-crimson cursor-pointer h-10 px-4 rounded-xl text-xs font-bold text-white border border-white/20 inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Nuevo Producto</span>
          </button>
        ) : subSection === 'categories' ? (
          <button
            type="button"
            onClick={openNewCategoryModal}
            className="cn-btn-crimson cursor-pointer h-10 px-4 rounded-xl text-xs font-bold text-white border border-white/20 inline-flex items-center gap-1.5"
          >
            <FolderPlus className="w-4 h-4" aria-hidden="true" />
            <span>Nueva Categoría</span>
          </button>
        ) : null}
      </div>

      {/* =====================================================================
          SUB-TAB 1: PRODUCTS CRUD + INLINE PRICE EDIT + 3-STATE AVAILABILITY
          ===================================================================== */}
      {subSection === 'products' ? (
        <div className="space-y-4">
          {/* Filters Toolbar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="relative md:col-span-5">
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar producto para editar precio o estado..."
                className="w-full h-10 pl-10 pr-3.5 rounded-xl text-xs sm:text-sm border border-white/15 bg-black/50 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#ff1f32]/65"
              />
            </div>

            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              aria-label="Filtrar productos por categoría"
              className="md:col-span-4 h-10 px-3 rounded-xl text-xs font-semibold border border-white/15 bg-[#121218] text-white"
            >
              <option value="all">Todas las categorías ({categories.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | AvailabilityStatus)
              }
              aria-label="Filtrar por disponibilidad"
              className="md:col-span-3 h-10 px-3 rounded-xl text-xs font-semibold border border-white/15 bg-[#121218] text-white"
            >
              <option value="all">Todos los estados</option>
              <option value="available">Disponibles</option>
              <option value="sold_out">Agotados</option>
              <option value="hidden">Ocultos</option>
            </select>
          </div>

          <div className="text-xs text-zinc-400 tabular-nums">
            Mostrando {filteredItems.length} de {items.length} productos · Cambios reflejados al
            instante en /carta
          </div>

          {/* Products List */}
          <div className="space-y-2.5">
            {filteredItems.map((item) => {
              const cat = categories.find((c) => c.id === item.cat);
              const status: AvailabilityStatus = item.status ?? 'available';
              const draft = inlineDrafts[item.id];
              const isDirty = Boolean(draft);
              const justSaved = savedPingId === item.id;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl p-4 border border-white/14 bg-white/[0.04] hover:border-white/24 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  {/* Info & Optional Thumbnail */}
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover border border-white/15 shrink-0"
                      />
                    ) : null}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-white">{item.name}</span>
                        <span
                          className="px-2 py-0.5 rounded-md text-[11px] font-semibold border border-white/12 text-zinc-200"
                          style={{ background: `${cat?.ribbon ?? '#b91c22'}33` }}
                        >
                          {cat?.name ?? item.cat}
                        </span>
                        {item.tags.map((t) => (
                          <span
                            key={t}
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-white/[0.08] text-zinc-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-1">{item.desc}</p>
                    </div>
                  </div>

                  {/* Quick Inline Price Inputs (Simple or Variants) */}
                  <div className="flex flex-wrap items-center gap-2">
                    {item.variants && item.variants.length > 0 ? (
                      item.variants.map((v, idx) => {
                        const val = draft?.variants?.[idx] ?? String(v.price);
                        return (
                          <label key={v.label} className="flex flex-col gap-0.5">
                            <span className="text-[10px] font-bold uppercase text-zinc-400">
                              {v.label}
                            </span>
                            <input
                              type="number"
                              min={0}
                              step={500}
                              value={val}
                              onChange={(e) => {
                                const baseVariants =
                                  draft?.variants ?? item.variants!.map((x) => String(x.price));
                                const nextVariants = [...baseVariants];
                                nextVariants[idx] = e.target.value;
                                setInlineDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: {
                                    price: nextVariants[0] ?? String(item.price),
                                    variants: nextVariants,
                                  },
                                }));
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') void handleQuickPriceSave(item);
                              }}
                              className="w-28 h-9 px-2.5 rounded-lg text-xs font-extrabold tabular-nums text-white bg-black/55 border border-white/18 focus:outline-none focus:ring-2 focus:ring-[#ff1f32]/65"
                            />
                          </label>
                        );
                      })
                    ) : (
                      <label className="flex flex-col gap-0.5">
                        <span className="text-[10px] font-bold uppercase text-zinc-400">
                          Precio COP
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={500}
                          value={draft?.price ?? String(item.price)}
                          onChange={(e) =>
                            setInlineDrafts((prev) => ({
                              ...prev,
                              [item.id]: { price: e.target.value },
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') void handleQuickPriceSave(item);
                          }}
                          className="w-28 h-9 px-2.5 rounded-lg text-xs font-extrabold tabular-nums text-white bg-black/55 border border-white/18 focus:outline-none focus:ring-2 focus:ring-[#ff1f32]/65"
                        />
                      </label>
                    )}

                    {isDirty ? (
                      <button
                        type="button"
                        onClick={() => void handleQuickPriceSave(item)}
                        className="cn-press cursor-pointer self-end h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1"
                        title="Guardar precio rápido"
                      >
                        <Save className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Guardar</span>
                      </button>
                    ) : justSaved ? (
                      <span className="self-end h-9 px-2.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>OK</span>
                      </span>
                    ) : null}

                    {/* 3-State Quick Availability Switch */}
                    <div
                      className="self-end inline-flex p-0.5 rounded-xl border border-white/14 bg-black/45"
                      role="group"
                      aria-label={`Disponibilidad de ${item.name}`}
                    >
                      {(
                        [
                          { id: 'available', label: 'Disponible', active: 'bg-emerald-500 text-zinc-950' },
                          { id: 'sold_out', label: 'Agotado', active: 'bg-amber-400 text-zinc-950' },
                          { id: 'hidden', label: 'Oculto', active: 'bg-zinc-600 text-white' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => void updateItemStatus(item.id, opt.id)}
                          className={`cursor-pointer px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                            status === opt.id
                              ? opt.active
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {/* Full Edit & Delete */}
                    <div className="self-end flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingItem({ ...item })}
                        className="cn-press cursor-pointer h-9 w-9 rounded-lg border border-white/16 bg-white/[0.06] hover:bg-white/[0.14] text-zinc-200 flex items-center justify-center"
                        title="Editar producto completo"
                        aria-label={`Editar ${item.name}`}
                      >
                        <Edit3 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`¿Eliminar "${item.name}" de la carta?`)) {
                            void deleteItem(item.id);
                          }
                        }}
                        className="cn-press cursor-pointer h-9 w-9 rounded-lg border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-300 flex items-center justify-center"
                        title="Eliminar producto"
                        aria-label={`Eliminar ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* =====================================================================
          SUB-TAB 2: CATEGORIES CRUD
          ===================================================================== */}
      {subSection === 'categories' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {categories.map((cat) => {
            const count = items.filter((i) => i.cat === cat.id).length;
            return (
              <div
                key={cat.id}
                className="rounded-2xl p-4 border border-white/14 bg-white/[0.04] flex items-center justify-between gap-3"
                style={{ borderTop: `3px solid ${cat.ribbon}` }}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-rock text-lg text-white tracking-wide">
                      {cat.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-white/10 text-zinc-300 uppercase">
                      {cat.world}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 truncate">{cat.subtitle}</p>
                  <p className="text-[11px] text-zinc-500 tabular-nums">
                    Orden #{cat.order} · {count} productos
                    {cat.colHeaders ? ` · Columnas: ${cat.colHeaders.join(' | ')}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingCategory({ ...cat })}
                    className="cn-press cursor-pointer h-9 w-9 rounded-lg border border-white/15 bg-white/[0.06] hover:bg-white/[0.14] text-white flex items-center justify-center"
                    aria-label={`Editar categoría ${cat.name}`}
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(
                          `¿Eliminar la categoría "${cat.name}"? Sus ${count} productos quedarán sin categoría visible hasta reasignarlos.`
                        )
                      ) {
                        void deleteCategory(cat.id);
                      }
                    }}
                    className="cn-press cursor-pointer h-9 w-9 rounded-lg border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-300 flex items-center justify-center"
                    aria-label={`Eliminar categoría ${cat.name}`}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* =====================================================================
          SUB-TAB 3: LANDING DESTACADOS & ALMUERZOS DEL DÍA EDITOR
          ===================================================================== */}
      {subSection === 'landing' ? (
        <form onSubmit={(e) => void handleSaveLandingConfig(e)} className="space-y-6">
          {/* Almuerzos Editor */}
          <div className="rounded-2xl p-5 border border-white/15 bg-white/[0.04] space-y-4">
            <h3 className="font-rock text-xl tracking-wide text-white">
              ALMUERZOS DEL DÍA &amp; TIQUETERA
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="font-bold text-zinc-400">Horario / Etiqueta</span>
                <input
                  type="text"
                  value={lunchDraft.scheduleBadge}
                  onChange={(e) =>
                    setLunchDraft((p) => ({ ...p, scheduleBadge: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/50 text-white"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-bold text-zinc-400">Título de la sección</span>
                <input
                  type="text"
                  value={lunchDraft.title}
                  onChange={(e) => setLunchDraft((p) => ({ ...p, title: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/50 text-white"
                />
              </label>
              <label className="space-y-1 text-xs md:col-span-2">
                <span className="font-bold text-zinc-400">Descripción principal</span>
                <textarea
                  rows={2}
                  value={lunchDraft.description}
                  onChange={(e) =>
                    setLunchDraft((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full p-3 rounded-xl border border-white/15 bg-black/50 text-white"
                />
              </label>
              <label className="space-y-1 text-xs md:col-span-2">
                <span className="font-bold text-zinc-400">
                  Nota destacada del Menú de Almuerzo de Hoy
                </span>
                <input
                  type="text"
                  value={lunchDraft.dailySpecialNote}
                  onChange={(e) =>
                    setLunchDraft((p) => ({ ...p, dailySpecialNote: e.target.value }))
                  }
                  placeholder="Ej. Hoy: Sopa de tortilla + Lomo a la plancha o Trucha al ajillo + Jugo natural"
                  className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/50 text-white"
                />
              </label>
            </div>
          </div>

          {/* 6 Imperdibles Bento Editor */}
          <div className="space-y-3">
            <h3 className="font-rock text-xl tracking-wide text-white">
              LOS 6 IMPERDIBLES DE LA LANDING
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {highlightsDraft.map((hl, idx) => (
                <div
                  key={hl.id}
                  className="rounded-2xl p-4 border border-white/14 bg-white/[0.04] space-y-3"
                  style={{ borderTop: `3px solid ${hl.accentColor}` }}
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="space-y-1 text-xs">
                      <span className="font-bold text-zinc-400">Título</span>
                      <input
                        type="text"
                        value={hl.title}
                        onChange={(e) =>
                          setHighlightsDraft((prev) =>
                            prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                          )
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-white/15 bg-black/50 text-white"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="font-bold text-zinc-400">Precio mostrado</span>
                      <input
                        type="text"
                        value={hl.priceLabel}
                        onChange={(e) =>
                          setHighlightsDraft((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, priceLabel: e.target.value } : x
                            )
                          )
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-white/15 bg-black/50 text-white"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="font-bold text-zinc-400">Etiqueta</span>
                      <input
                        type="text"
                        value={hl.eyebrowTag}
                        onChange={(e) =>
                          setHighlightsDraft((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, eyebrowTag: e.target.value } : x
                            )
                          )
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-white/15 bg-black/50 text-white"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="font-bold text-zinc-400">Salto a Categoría</span>
                      <select
                        value={hl.categoryId}
                        onChange={(e) =>
                          setHighlightsDraft((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, categoryId: e.target.value } : x
                            )
                          )
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-white/15 bg-[#121218] text-white"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="space-y-1 text-xs block">
                    <span className="font-bold text-zinc-400">Descripción</span>
                    <textarea
                      rows={2}
                      value={hl.description}
                      onChange={(e) =>
                        setHighlightsDraft((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, description: e.target.value } : x
                          )
                        )
                      }
                      className="w-full p-2.5 rounded-lg border border-white/15 bg-black/50 text-white"
                    />
                  </label>

                  <label className="space-y-1 text-xs block">
                    <span className="font-bold text-zinc-400">
                      URL de Foto Real (opcional)
                    </span>
                    <input
                      type="url"
                      value={hl.imageUrl ?? ''}
                      placeholder="https://... o /images/..."
                      onChange={(e) =>
                        setHighlightsDraft((prev) =>
                          prev.map((x, i) =>
                            i === idx
                              ? { ...x, imageUrl: e.target.value.trim() || undefined }
                              : x
                          )
                        )
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-white/15 bg-black/50 text-white"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            {landingSaved ? (
              <span className="text-xs font-bold text-emerald-400 inline-flex items-center gap-1">
                <Check className="w-4 h-4" /> Cambios guardados en la Landing
              </span>
            ) : null}
            <button
              type="submit"
              className="cn-btn-crimson cursor-pointer h-11 px-6 rounded-xl text-xs sm:text-sm font-bold text-white border border-white/20 inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Guardar Destacados y Almuerzos</span>
            </button>
          </div>
        </form>
      ) : null}

      {/* =====================================================================
          PRODUCT FULL EDITOR MODAL
          ===================================================================== */}
      {editingItem ? (
        <ProductEditorModal
          initial={editingItem}
          categories={categories}
          onClose={() => setEditingItem(null)}
          onSave={async (next) => {
            await saveItem(next);
            setEditingItem(null);
          }}
        />
      ) : null}

      {/* =====================================================================
          CATEGORY FULL EDITOR MODAL
          ===================================================================== */}
      {editingCategory ? (
        <CategoryEditorModal
          initial={editingCategory}
          onClose={() => setEditingCategory(null)}
          onSave={async (next) => {
            await saveCategory(next);
            setEditingCategory(null);
          }}
        />
      ) : null}
    </div>
  );
}

function ProductEditorModal({
  initial,
  categories,
  onClose,
  onSave,
}: {
  initial: MenuItem;
  categories: MenuCategory[];
  onClose: () => void;
  onSave: (item: MenuItem) => Promise<void>;
}) {
  const [draft, setDraft] = useState<MenuItem>(initial);
  const [optionsText, setOptionsText] = useState((initial.options ?? []).join(', '));
  const [saving, setSaving] = useState(false);

  const toggleTag = (tagId: MenuTag) => {
    setDraft((prev) => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter((t) => t !== tagId)
        : [...prev.tags, tagId],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    setSaving(true);
    try {
      const parsedOptions = optionsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const cleanedVariants = (draft.variants ?? []).filter((v) => v.label.trim());

      await onSave({
        ...draft,
        name: draft.name.trim(),
        desc: draft.desc.trim(),
        subcat: draft.subcat?.trim() || undefined,
        badge: draft.badge?.trim() || undefined,
        imageUrl: draft.imageUrl?.trim() || undefined,
        customPriceLabel: draft.customPriceLabel?.trim() || undefined,
        options: parsedOptions.length > 0 ? parsedOptions : undefined,
        variants: cleanedVariants.length > 0 ? cleanedVariants : undefined,
        price:
          cleanedVariants.length > 0 ? cleanedVariants[0].price : Number(draft.price) || 0,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Editor de producto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cn-glass-strong border border-white/22 rounded-3xl w-full max-w-2xl max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-rock text-2xl tracking-wide text-white">
            {initial.name ? `EDITAR: ${initial.name}` : 'NUEVO PRODUCTO'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer w-9 h-9 rounded-full border border-white/15 bg-white/[0.08] text-white flex items-center justify-center"
            aria-label="Cerrar editor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Nombre del producto *</span>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Categoría</span>
              <select
                value={draft.cat}
                onChange={(e) => setDraft((p) => ({ ...p, cat: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#121218] text-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Precio base (COP)</span>
              <input
                type="number"
                min={0}
                step={500}
                value={draft.price}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, price: Number(e.target.value) || 0 }))
                }
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white tabular-nums"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Subcategoría (opcional)</span>
              <input
                type="text"
                value={draft.subcat ?? ''}
                placeholder="Ej. Cervezas Nacionales, Pastas..."
                onChange={(e) => setDraft((p) => ({ ...p, subcat: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Insignia / Badge (opcional)</span>
              <input
                type="text"
                value={draft.badge ?? ''}
                placeholder="Ej. Para 4 personas, Vaso 16 oz..."
                onChange={(e) => setDraft((p) => ({ ...p, badge: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Estado en /carta</span>
              <select
                value={draft.status ?? 'available'}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    status: e.target.value as AvailabilityStatus,
                  }))
                }
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-[#121218] text-white"
              >
                <option value="available">Disponible</option>
                <option value="sold_out">Agotado (visible con sello)</option>
                <option value="hidden">Oculto en la carta</option>
              </select>
            </label>
          </div>

          <label className="space-y-1 text-xs block">
            <span className="font-bold text-zinc-400">Descripción</span>
            <textarea
              rows={2}
              value={draft.desc}
              onChange={(e) => setDraft((p) => ({ ...p, desc: e.target.value }))}
              className="w-full p-3 rounded-xl border border-white/15 bg-black/55 text-white"
            />
          </label>

          {/* Image URL with live preview */}
          <div className="space-y-1.5">
            <label className="space-y-1 text-xs block">
              <span className="font-bold text-zinc-400">URL de fotografía del plato (opcional)</span>
              <input
                type="url"
                value={draft.imageUrl ?? ''}
                placeholder="https://... o /images/plato.jpg"
                onChange={(e) => setDraft((p) => ({ ...p, imageUrl: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white"
              />
            </label>
            {draft.imageUrl ? (
              <div className="flex items-center gap-3 p-2 rounded-xl border border-white/12 bg-black/40">
                <img
                  src={draft.imageUrl}
                  alt="Vista previa"
                  className="w-16 h-12 rounded-lg object-cover border border-white/15"
                />
                <span className="text-xs text-zinc-300">Vista previa de imagen asignada</span>
              </div>
            ) : null}
          </div>

          {/* Variants Editor */}
          <div className="space-y-2 p-3.5 rounded-2xl border border-white/12 bg-white/[0.03]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                Variantes / Presentaciones (ej. Normal / Vaso Michelada)
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    variants: [...(p.variants ?? []), { label: '', price: p.price || 0 }],
                  }))
                }
                className="cursor-pointer text-xs font-bold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Añadir variante
              </button>
            </div>
            {(draft.variants ?? []).map((v, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Ej. Normal"
                  value={v.label}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      variants: (p.variants ?? []).map((x, i) =>
                        i === idx ? { ...x, label: e.target.value } : x
                      ),
                    }))
                  }
                  className="col-span-6 h-9 px-2.5 rounded-lg text-xs border border-white/15 bg-black/50 text-white"
                />
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={v.price}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      variants: (p.variants ?? []).map((x, i) =>
                        i === idx ? { ...x, price: Number(e.target.value) || 0 } : x
                      ),
                    }))
                  }
                  className="col-span-4 h-9 px-2.5 rounded-lg text-xs border border-white/15 bg-black/50 text-white tabular-nums"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      variants: (p.variants ?? []).filter((_, i) => i !== idx),
                    }))
                  }
                  className="col-span-2 h-9 rounded-lg border border-red-500/30 text-red-300 hover:bg-red-500/15 flex items-center justify-center cursor-pointer"
                  aria-label="Quitar variante"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Options (Flavors / Choices) */}
          <label className="space-y-1 text-xs block">
            <span className="font-bold text-zinc-400">
              Sabores / Opciones (separadas por coma, opcional)
            </span>
            <input
              type="text"
              value={optionsText}
              onChange={(e) => setOptionsText(e.target.value)}
              placeholder="Ej. Cereza, Manzana, Maracuyá, Sandía"
              className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white"
            />
          </label>

          {/* Tags & Authentic PDF Flags */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
              Etiquetas y Sellos de la Carta
            </span>
            <div className="flex flex-wrap gap-2">
              {ALL_TAGS.map((t) => {
                const active = draft.tags.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTag(t.id)}
                    className={`cursor-pointer px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                      active
                        ? 'bg-white text-zinc-950 border-transparent'
                        : 'bg-white/[0.06] text-zinc-300 border-white/15'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setDraft((p) => ({ ...p, stones: !p.stones }))}
                className={`cursor-pointer px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  draft.stones
                    ? 'bg-red-600 text-white border-transparent'
                    : 'bg-white/[0.06] text-zinc-300 border-white/15'
                }`}
              >
                Lengua Stones
              </button>
              <button
                type="button"
                onClick={() => setDraft((p) => ({ ...p, chili: !p.chili }))}
                className={`cursor-pointer px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  draft.chili
                    ? 'bg-red-600 text-white border-transparent'
                    : 'bg-white/[0.06] text-zinc-300 border-white/15'
                }`}
              >
                Ícono Ají
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/12">
            <span className="text-xs text-zinc-400 tabular-nums">
              Precio vista previa: <strong className="text-white">{formatCOP(draft.price)}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer h-10 px-4 rounded-xl border border-white/15 text-xs font-bold text-zinc-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cn-btn-crimson cursor-pointer h-10 px-5 rounded-xl text-xs font-bold text-white border border-white/20"
              >
                {saving ? 'Guardando...' : 'Guardar Producto'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function CategoryEditorModal({
  initial,
  onClose,
  onSave,
}: {
  initial: MenuCategory;
  onClose: () => void;
  onSave: (category: MenuCategory) => Promise<void>;
}) {
  const [draft, setDraft] = useState<MenuCategory>(initial);
  const [col1, setCol1] = useState(initial.colHeaders?.[0] ?? '');
  const [col2, setCol2] = useState(initial.colHeaders?.[1] ?? '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    await onSave({
      ...draft,
      name: draft.name.trim(),
      subtitle: draft.subtitle.trim(),
      colHeaders: col1.trim() && col2.trim() ? [col1.trim(), col2.trim()] : null,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Editor de categoría"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cn-glass-strong border border-white/22 rounded-3xl w-full max-w-lg p-5 sm:p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-rock text-2xl tracking-wide text-white">
            {initial.name ? `CATEGORÍA: ${initial.name}` : 'NUEVA CATEGORÍA'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer w-9 h-9 rounded-full border border-white/15 bg-white/[0.08] text-white flex items-center justify-center"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <label className="space-y-1 text-xs block">
            <span className="font-bold text-zinc-400">Nombre *</span>
            <input
              type="text"
              required
              value={draft.name}
              onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
              className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white"
            />
          </label>

          <label className="space-y-1 text-xs block">
            <span className="font-bold text-zinc-400">Subtítulo del banderín</span>
            <input
              type="text"
              value={draft.subtitle}
              onChange={(e) => setDraft((p) => ({ ...p, subtitle: e.target.value }))}
              className="w-full h-10 px-3 rounded-xl border border-white/15 bg-black/55 text-white"
            />
          </label>

          <div className="grid grid-cols-3 gap-2.5">
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Mundo</span>
              <select
                value={draft.world}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, world: e.target.value as MenuWorld }))
                }
                className="w-full h-10 px-2.5 rounded-xl border border-white/15 bg-[#121218] text-white"
              >
                <option value="comida">Comida</option>
                <option value="bar">Bar</option>
                <option value="heladeria">Heladería</option>
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Ícono</span>
              <select
                value={draft.icon}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, icon: e.target.value as CategoryIconKey }))
                }
                className="w-full h-10 px-2.5 rounded-xl border border-white/15 bg-[#121218] text-white"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Orden</span>
              <input
                type="number"
                min={1}
                value={draft.order}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, order: Number(e.target.value) || 1 }))
                }
                className="w-full h-10 px-2.5 rounded-xl border border-white/15 bg-black/55 text-white tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Color Banderín 1</span>
              <input
                type="color"
                value={draft.ribbon}
                onChange={(e) => setDraft((p) => ({ ...p, ribbon: e.target.value }))}
                className="w-full h-10 rounded-xl border border-white/15 bg-black/55 cursor-pointer"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Color Banderín 2</span>
              <input
                type="color"
                value={draft.ribbon2}
                onChange={(e) => setDraft((p) => ({ ...p, ribbon2: e.target.value }))}
                className="w-full h-10 rounded-xl border border-white/15 bg-black/55 cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Columna Dual 1 (opc.)</span>
              <input
                type="text"
                value={col1}
                onChange={(e) => setCol1(e.target.value)}
                placeholder="Ej. Normal"
                className="w-full h-9 px-2.5 rounded-xl border border-white/15 bg-black/55 text-white"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-400">Columna Dual 2 (opc.)</span>
              <input
                type="text"
                value={col2}
                onChange={(e) => setCol2(e.target.value)}
                placeholder="Ej. Vaso Michelada"
                className="w-full h-9 px-2.5 rounded-xl border border-white/15 bg-black/55 text-white"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-white/12">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer h-10 px-4 rounded-xl border border-white/15 text-xs font-bold text-zinc-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="cn-btn-crimson cursor-pointer h-10 px-5 rounded-xl text-xs font-bold text-white border border-white/20"
            >
              Guardar Categoría
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
