import { CATEGORIES_SEED } from '../data/categoriesSeed';
import { MENU_ITEMS_SEED } from '../data/menuSeed';
import { SITE_CONFIG_SEED } from '../data/siteConfigSeed';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabaseClient';
import type {
  AvailabilityStatus,
  CategoryIconKey,
  MenuCategory,
  MenuItem,
  MenuTag,
  MenuVariant,
  MenuWorld,
  SiteConfig,
} from '../types';

const FAVORITES_STORAGE_KEY = 'cn_favorites_v2';

interface DbCategoryRow {
  id: string;
  name: string;
  subtitle: string;
  world: MenuWorld;
  ribbon: string;
  ribbon2: string;
  icon: CategoryIconKey;
  col_headers: [string, string] | null;
  sort_order: number;
}

interface DbMenuItemRow {
  id: string;
  cat: string;
  name: string;
  price: number;
  custom_price_label: string | null;
  subcat: string | null;
  tags: MenuTag[] | null;
  badge: string | null;
  stones: boolean;
  chili: boolean;
  acdc: boolean;
  variants_label: string | null;
  variants: MenuVariant[] | null;
  options_label: string | null;
  options: string[] | null;
  description: string;
  image_url: string | null;
  status: AvailabilityStatus;
  sort_order: number;
}

function mapRowToCategory(row: DbCategoryRow): MenuCategory {
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle ?? '',
    world: row.world,
    ribbon: row.ribbon,
    ribbon2: row.ribbon2,
    icon: row.icon,
    colHeaders: row.col_headers ?? null,
    order: row.sort_order,
  };
}

function mapCategoryToRow(cat: MenuCategory): DbCategoryRow {
  return {
    id: cat.id,
    name: cat.name,
    subtitle: cat.subtitle ?? '',
    world: cat.world,
    ribbon: cat.ribbon,
    ribbon2: cat.ribbon2,
    icon: cat.icon,
    col_headers: cat.colHeaders ?? null,
    sort_order: cat.order,
  };
}

function mapRowToItem(row: DbMenuItemRow): MenuItem {
  return {
    id: row.id,
    cat: row.cat,
    name: row.name,
    price: row.price,
    customPriceLabel: row.custom_price_label ?? undefined,
    subcat: row.subcat ?? undefined,
    tags: Array.isArray(row.tags) ? row.tags : [],
    badge: row.badge ?? undefined,
    stones: Boolean(row.stones),
    chili: Boolean(row.chili),
    acdc: Boolean(row.acdc),
    variantsLabel: row.variants_label ?? undefined,
    variants: Array.isArray(row.variants) && row.variants.length > 0 ? row.variants : undefined,
    optionsLabel: row.options_label ?? undefined,
    options: Array.isArray(row.options) && row.options.length > 0 ? row.options : undefined,
    desc: row.description ?? '',
    imageUrl: row.image_url ?? undefined,
    status: row.status ?? 'available',
  };
}

function mapItemToRow(item: MenuItem, sortOrder?: number): DbMenuItemRow {
  return {
    id: item.id,
    cat: item.cat,
    name: item.name,
    price: item.price,
    custom_price_label: item.customPriceLabel ?? null,
    subcat: item.subcat ?? null,
    tags: item.tags ?? [],
    badge: item.badge ?? null,
    stones: Boolean(item.stones),
    chili: Boolean(item.chili),
    acdc: Boolean(item.acdc),
    variants_label: item.variantsLabel ?? null,
    variants: item.variants && item.variants.length > 0 ? item.variants : null,
    options_label: item.optionsLabel ?? null,
    options: item.options && item.options.length > 0 ? item.options : null,
    description: item.desc ?? '',
    image_url: item.imageUrl ?? null,
    status: item.status ?? 'available',
    sort_order: sortOrder ?? 0,
  };
}

function readLocalFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeLocalFavorites(ids: string[]): void {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

export interface MenuRepository {
  getCategories(): Promise<MenuCategory[]>;
  saveCategory(category: MenuCategory): Promise<MenuCategory[]>;
  deleteCategory(categoryId: string): Promise<MenuCategory[]>;
  replaceCategories(categories: MenuCategory[]): Promise<MenuCategory[]>;

  getItems(): Promise<MenuItem[]>;
  saveItem(item: MenuItem): Promise<MenuItem[]>;
  updateItemStatus(itemId: string, status: AvailabilityStatus): Promise<MenuItem[]>;
  deleteItem(itemId: string): Promise<MenuItem[]>;
  replaceItems(items: MenuItem[]): Promise<MenuItem[]>;

  getSiteConfig(): Promise<SiteConfig>;
  saveSiteConfig(config: SiteConfig): Promise<SiteConfig>;

  getFavorites(): Promise<string[]>;
  saveFavorites(ids: string[]): Promise<string[]>;

  resetMenuDefaults(): Promise<{
    categories: MenuCategory[];
    items: MenuItem[];
    siteConfig: SiteConfig;
  }>;
}

export const menuRepository: MenuRepository = {
  async getCategories() {
    if (!isSupabaseConfigured()) return [...CATEGORIES_SEED].sort((a, b) => a.order - b.order);

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('menu_categories')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return [...CATEGORIES_SEED].sort((a, b) => a.order - b.order);
    }

    return (data as DbCategoryRow[]).map(mapRowToCategory);
  },

  async saveCategory(category) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('menu_categories')
      .upsert(mapCategoryToRow(category), { onConflict: 'id' });
    if (error) throw new Error(error.message);
    return this.getCategories();
  },

  async deleteCategory(categoryId) {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('menu_categories').delete().eq('id', categoryId);
    if (error) throw new Error(error.message);
    return this.getCategories();
  },

  async replaceCategories(categories) {
    const supabase = getSupabaseClient();
    const rows = categories.map((c, idx) =>
      mapCategoryToRow({ ...c, order: c.order || idx + 1 })
    );
    const { error } = await supabase
      .from('menu_categories')
      .upsert(rows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
    return this.getCategories();
  },

  async getItems() {
    if (!isSupabaseConfigured()) return [...MENU_ITEMS_SEED];

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });

    if (error || !data) {
      return [...MENU_ITEMS_SEED];
    }

    return (data as DbMenuItemRow[]).map(mapRowToItem);
  },

  async saveItem(item) {
    const supabase = getSupabaseClient();
    const existing = await this.getItems();
    const existingIdx = existing.findIndex((i) => i.id === item.id);
    const sortOrder = existingIdx >= 0 ? existingIdx + 1 : 0;

    const { error } = await supabase
      .from('menu_items')
      .upsert(mapItemToRow(item, sortOrder), { onConflict: 'id' });
    if (error) throw new Error(error.message);
    return this.getItems();
  },

  async updateItemStatus(itemId, status) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('menu_items')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', itemId);
    if (error) throw new Error(error.message);
    return this.getItems();
  },

  async deleteItem(itemId) {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('menu_items').delete().eq('id', itemId);
    if (error) throw new Error(error.message);
    return this.getItems();
  },

  async replaceItems(items) {
    const supabase = getSupabaseClient();
    const rows = items.map((item, idx) => mapItemToRow(item, idx + 1));
    const { error } = await supabase.from('menu_items').upsert(rows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
    return this.getItems();
  },

  async getSiteConfig() {
    if (!isSupabaseConfigured()) return { ...SITE_CONFIG_SEED };

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('site_config')
      .select('config')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data?.config) {
      return { ...SITE_CONFIG_SEED };
    }

    const cfg = data.config as Partial<SiteConfig>;
    return {
      ...SITE_CONFIG_SEED,
      ...cfg,
      lunch: {
        ...SITE_CONFIG_SEED.lunch,
        ...(cfg.lunch ?? {}),
      },
      featuredHighlights:
        Array.isArray(cfg.featuredHighlights) && cfg.featuredHighlights.length > 0
          ? cfg.featuredHighlights
          : SITE_CONFIG_SEED.featuredHighlights,
    };
  },

  async saveSiteConfig(config) {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('site_config')
      .upsert({ id: 1, config, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (error) throw new Error(error.message);
    return config;
  },

  async getFavorites() {
    return readLocalFavorites();
  },

  async saveFavorites(ids) {
    writeLocalFavorites(ids);
    return ids;
  },

  async resetMenuDefaults() {
    await this.replaceCategories(CATEGORIES_SEED);
    await this.replaceItems(MENU_ITEMS_SEED);
    await this.saveSiteConfig(SITE_CONFIG_SEED);
    const [categories, items, siteConfig] = await Promise.all([
      this.getCategories(),
      this.getItems(),
      this.getSiteConfig(),
    ]);
    return { categories, items, siteConfig };
  },
};
