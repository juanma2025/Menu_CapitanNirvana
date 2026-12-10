import { CATEGORIES_SEED } from '../data/categoriesSeed';
import { MENU_ITEMS_SEED } from '../data/menuSeed';
import { SITE_CONFIG_SEED } from '../data/siteConfigSeed';
import type { AvailabilityStatus, MenuCategory, MenuItem, SiteConfig } from '../types';

const KEYS = {
  CATEGORIES: 'cn_categories_v2',
  ITEMS: 'cn_menu_items_v2',
  SITE_CONFIG: 'cn_site_config_v2',
  FAVORITES: 'cn_favorites_v2',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or private mode fallback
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

/**
 * LocalStorage implementation of MenuRepository.
 * Designed with async Promise signatures so swapping to Supabase/Firebase
 * requires changing only this file without touching UI components.
 */
export const menuRepository: MenuRepository = {
  async getCategories() {
    const cats = readStorage<MenuCategory[]>(KEYS.CATEGORIES, CATEGORIES_SEED);
    if (!Array.isArray(cats) || cats.length === 0) {
      writeStorage(KEYS.CATEGORIES, CATEGORIES_SEED);
      return [...CATEGORIES_SEED].sort((a, b) => a.order - b.order);
    }
    return [...cats].sort((a, b) => a.order - b.order);
  },

  async saveCategory(category) {
    const current = await this.getCategories();
    const idx = current.findIndex((c) => c.id === category.id);
    const next =
      idx >= 0
        ? current.map((c) => (c.id === category.id ? category : c))
        : [...current, { ...category, order: category.order || current.length + 1 }];
    const sorted = [...next].sort((a, b) => a.order - b.order);
    writeStorage(KEYS.CATEGORIES, sorted);
    return sorted;
  },

  async deleteCategory(categoryId) {
    const current = await this.getCategories();
    const next = current.filter((c) => c.id !== categoryId);
    writeStorage(KEYS.CATEGORIES, next);
    return next;
  },

  async replaceCategories(categories) {
    const sorted = [...categories].sort((a, b) => a.order - b.order);
    writeStorage(KEYS.CATEGORIES, sorted);
    return sorted;
  },

  async getItems() {
    const items = readStorage<MenuItem[]>(KEYS.ITEMS, MENU_ITEMS_SEED);
    if (!Array.isArray(items) || items.length === 0) {
      writeStorage(KEYS.ITEMS, MENU_ITEMS_SEED);
      return [...MENU_ITEMS_SEED];
    }
    return items.map((item) => ({
      ...item,
      status: item.status ?? 'available',
    }));
  },

  async saveItem(item) {
    const current = await this.getItems();
    const normalized: MenuItem = {
      ...item,
      status: item.status ?? 'available',
    };
    const idx = current.findIndex((i) => i.id === normalized.id);
    const next =
      idx >= 0
        ? current.map((i) => (i.id === normalized.id ? normalized : i))
        : [normalized, ...current];
    writeStorage(KEYS.ITEMS, next);
    return next;
  },

  async updateItemStatus(itemId, status) {
    const current = await this.getItems();
    const next = current.map((item) =>
      item.id === itemId ? { ...item, status } : item
    );
    writeStorage(KEYS.ITEMS, next);
    return next;
  },

  async deleteItem(itemId) {
    const current = await this.getItems();
    const next = current.filter((i) => i.id !== itemId);
    writeStorage(KEYS.ITEMS, next);
    return next;
  },

  async replaceItems(items) {
    const normalized = items.map((item) => ({
      ...item,
      status: item.status ?? 'available',
    }));
    writeStorage(KEYS.ITEMS, normalized);
    return normalized;
  },

  async getSiteConfig() {
    const cfg = readStorage<SiteConfig>(KEYS.SITE_CONFIG, SITE_CONFIG_SEED);
    if (!cfg || !cfg.brandName) {
      writeStorage(KEYS.SITE_CONFIG, SITE_CONFIG_SEED);
      return SITE_CONFIG_SEED;
    }
    const addressMigrated = cfg.address === 'C.C. Galerías Super Éxito';
    const mapsMigrated = Boolean(cfg.mapsUrl?.includes('Galerias+Super+Exito'));
    const merged: SiteConfig = {
      ...SITE_CONFIG_SEED,
      ...cfg,
      address: addressMigrated ? SITE_CONFIG_SEED.address : cfg.address,
      mapsUrl: mapsMigrated ? SITE_CONFIG_SEED.mapsUrl : cfg.mapsUrl,
      lunch: {
        ...SITE_CONFIG_SEED.lunch,
        ...(cfg.lunch ?? {}),
      },
      featuredHighlights:
        Array.isArray(cfg.featuredHighlights) && cfg.featuredHighlights.length > 0
          ? cfg.featuredHighlights
          : SITE_CONFIG_SEED.featuredHighlights,
    };
    if (addressMigrated || mapsMigrated) {
      writeStorage(KEYS.SITE_CONFIG, merged);
    }
    return merged;
  },

  async saveSiteConfig(config) {
    writeStorage(KEYS.SITE_CONFIG, config);
    return config;
  },

  async getFavorites() {
    const favs = readStorage<string[]>(KEYS.FAVORITES, []);
    return Array.isArray(favs) ? favs : [];
  },

  async saveFavorites(ids) {
    writeStorage(KEYS.FAVORITES, ids);
    return ids;
  },

  async resetMenuDefaults() {
    writeStorage(KEYS.CATEGORIES, CATEGORIES_SEED);
    writeStorage(KEYS.ITEMS, MENU_ITEMS_SEED);
    writeStorage(KEYS.SITE_CONFIG, SITE_CONFIG_SEED);
    return {
      categories: [...CATEGORIES_SEED],
      items: [...MENU_ITEMS_SEED],
      siteConfig: { ...SITE_CONFIG_SEED },
    };
  },
};
