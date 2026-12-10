import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { CATEGORIES_SEED } from '../data/categoriesSeed';
import { MENU_ITEMS_SEED } from '../data/menuSeed';
import { SITE_CONFIG_SEED } from '../data/siteConfigSeed';
import { backupService } from '../services/backupService';
import { menuRepository } from '../services/menuRepository';
import {
  reservationsRepository,
  type CreateReservationInput,
} from '../services/reservationsRepository';
import type {
  AvailabilityStatus,
  FullBackupPayload,
  MenuCategory,
  MenuItem,
  Reservation,
  ReservationStatus,
  SiteConfig,
} from '../types';

export interface IslandNotice {
  message: string;
  pill: string;
  pulseKey: number;
}

export interface ReservationsDrawerState {
  isOpen: boolean;
  initialTab: 'new' | 'list';
  prefillNote: string;
}

interface AppContextValue {
  isHydrated: boolean;
  categories: MenuCategory[];
  items: MenuItem[];
  siteConfig: SiteConfig;
  reservations: Reservation[];
  activeReservationCount: number;
  favorites: Set<string>;

  // Dynamic Island
  islandNotice: IslandNotice | null;
  flashIsland: (message: string, pill?: string) => void;

  // Global Overlays
  reservationsDrawer: ReservationsDrawerState;
  openReservationsDrawer: (tab?: 'new' | 'list', prefillNote?: string) => void;
  closeReservationsDrawer: () => void;

  isRouletteOpen: boolean;
  openRoulette: () => void;
  closeRoulette: () => void;

  activeDetailItemId: string | null;
  openItemDetail: (itemId: string) => void;
  closeItemDetail: () => void;

  // Actions: Favorites
  toggleFavorite: (itemId: string) => void;

  // Actions: Menu CRUD
  saveItem: (item: MenuItem) => Promise<void>;
  updateItemStatus: (itemId: string, status: AvailabilityStatus) => Promise<void>;
  deleteItem: (itemId: string) => Promise<void>;
  saveCategory: (category: MenuCategory) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  saveSiteConfig: (config: SiteConfig) => Promise<void>;

  // Actions: Reservations CRUD
  createReservation: (input: CreateReservationInput) => Promise<Reservation>;
  updateReservationStatus: (code: string, status: ReservationStatus) => Promise<void>;
  updateReservation: (reservation: Reservation) => Promise<void>;
  deleteReservation: (code: string) => Promise<void>;

  // Backup / Restore
  exportBackup: () => Promise<FullBackupPayload>;
  importBackup: (json: string) => Promise<void>;
  resetAllDefaults: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [categories, setCategories] = useState<MenuCategory[]>(CATEGORIES_SEED);
  const [items, setItems] = useState<MenuItem[]>(MENU_ITEMS_SEED);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(SITE_CONFIG_SEED);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  const [islandNotice, setIslandNotice] = useState<IslandNotice | null>(null);
  const islandTimerRef = useRef<number | null>(null);

  const [reservationsDrawer, setReservationsDrawer] = useState<ReservationsDrawerState>({
    isOpen: false,
    initialTab: 'new',
    prefillNote: '',
  });
  const [isRouletteOpen, setIsRouletteOpen] = useState(false);
  const [activeDetailItemId, setActiveDetailItemId] = useState<string | null>(null);

  // Hydrate asynchronously from decoupled repositories
  useEffect(() => {
    let active = true;
    async function hydrate() {
      const [cats, menuItems, config, resList, favs] = await Promise.all([
        menuRepository.getCategories(),
        menuRepository.getItems(),
        menuRepository.getSiteConfig(),
        reservationsRepository.getAll(),
        menuRepository.getFavorites(),
      ]);
      if (!active) return;
      setCategories(cats);
      setItems(menuItems);
      setSiteConfig(config);
      setReservations(resList);
      setFavoriteIds(favs);
      setIsHydrated(true);
    }
    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const flashIsland = useCallback((message: string, pill = 'ROCK') => {
    setIslandNotice((prev) => ({
      message,
      pill,
      pulseKey: (prev?.pulseKey ?? 0) + 1,
    }));
    if (islandTimerRef.current !== null) {
      window.clearTimeout(islandTimerRef.current);
    }
    islandTimerRef.current = window.setTimeout(() => {
      setIslandNotice(null);
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (islandTimerRef.current !== null) {
        window.clearTimeout(islandTimerRef.current);
      }
    };
  }, []);

  const openReservationsDrawer = useCallback(
    (tab: 'new' | 'list' = 'new', prefillNote = '') => {
      setReservationsDrawer({
        isOpen: true,
        initialTab: tab,
        prefillNote,
      });
    },
    []
  );

  const closeReservationsDrawer = useCallback(() => {
    setReservationsDrawer((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const openRoulette = useCallback(() => setIsRouletteOpen(true), []);
  const closeRoulette = useCallback(() => setIsRouletteOpen(false), []);

  const openItemDetail = useCallback((itemId: string) => {
    setActiveDetailItemId(itemId);
  }, []);

  const closeItemDetail = useCallback(() => {
    setActiveDetailItemId(null);
  }, []);

  const favorites = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const toggleFavorite = useCallback((itemId: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(itemId);
      const next = exists ? prev.filter((id) => id !== itemId) : [...prev, itemId];
      void menuRepository.saveFavorites(next);
      return next;
    });
  }, []);

  const saveItem = useCallback(
    async (item: MenuItem) => {
      const next = await menuRepository.saveItem(item);
      setItems(next);
      flashIsland(`Producto actualizado: ${item.name}`, 'ADMIN');
    },
    [flashIsland]
  );

  const updateItemStatus = useCallback(
    async (itemId: string, status: AvailabilityStatus) => {
      const next = await menuRepository.updateItemStatus(itemId, status);
      setItems(next);
    },
    []
  );

  const deleteItem = useCallback(
    async (itemId: string) => {
      const next = await menuRepository.deleteItem(itemId);
      setItems(next);
      flashIsland('Producto eliminado de la carta', 'ADMIN');
    },
    [flashIsland]
  );

  const saveCategory = useCallback(
    async (category: MenuCategory) => {
      const next = await menuRepository.saveCategory(category);
      setCategories(next);
      flashIsland(`Categoría guardada: ${category.name}`, 'ADMIN');
    },
    [flashIsland]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      const next = await menuRepository.deleteCategory(categoryId);
      setCategories(next);
      flashIsland('Categoría eliminada', 'ADMIN');
    },
    [flashIsland]
  );

  const saveSiteConfig = useCallback(
    async (config: SiteConfig) => {
      const next = await menuRepository.saveSiteConfig(config);
      setSiteConfig(next);
      flashIsland('Configuración del sitio actualizada', 'ADMIN');
    },
    [flashIsland]
  );

  const createReservation = useCallback(
    async (input: CreateReservationInput) => {
      const { reservation, all } = await reservationsRepository.create(input);
      setReservations(all);
      flashIsland(`Reserva ${reservation.code} · ${reservation.time}`, 'CONFIRMADA');
      return reservation;
    },
    [flashIsland]
  );

  const updateReservationStatus = useCallback(
    async (code: string, status: ReservationStatus) => {
      const next = await reservationsRepository.updateStatus(code, status);
      setReservations(next);
      if (status === 'cancelada') {
        flashIsland(`Reserva ${code} cancelada · 20s para reactivar`, 'CANCELADA');
      } else {
        flashIsland(`Reserva ${code} actualizada`, status.toUpperCase());
      }
    },
    [flashIsland]
  );

  const updateReservation = useCallback(
    async (reservation: Reservation) => {
      const next = await reservationsRepository.updateReservation(reservation);
      setReservations(next);
      flashIsland(`Reserva ${reservation.code} editada`, 'ADMIN');
    },
    [flashIsland]
  );

  const deleteReservation = useCallback(
    async (code: string) => {
      const next = await reservationsRepository.deleteReservation(code);
      setReservations(next);
      flashIsland(`Reserva ${code} eliminada`, 'ADMIN');
    },
    [flashIsland]
  );

  const exportBackup = useCallback(async () => {
    return backupService.exportFullBackup();
  }, []);

  const importBackup = useCallback(
    async (json: string) => {
      const restored = await backupService.importFullBackup(json);
      setCategories(restored.categories);
      setItems(restored.items);
      setSiteConfig(restored.siteConfig);
      setReservations(restored.reservations);
      flashIsland('Respaldo JSON restaurado', 'BACKUP');
    },
    [flashIsland]
  );

  const resetAllDefaults = useCallback(async () => {
    const [menuRes, resList] = await Promise.all([
      menuRepository.resetMenuDefaults(),
      reservationsRepository.resetDefaults(),
    ]);
    setCategories(menuRes.categories);
    setItems(menuRes.items);
    setSiteConfig(menuRes.siteConfig);
    setReservations(resList);
    flashIsland('Datos de fábrica restaurados', 'RESET');
  }, [flashIsland]);

  const activeReservationCount = useMemo(
    () =>
      reservations.filter(
        (r) => r.status === 'confirmada' || r.status === 'pendiente' || r.status === 'en_mesa'
      ).length,
    [reservations]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      isHydrated,
      categories,
      items,
      siteConfig,
      reservations,
      activeReservationCount,
      favorites,
      islandNotice,
      flashIsland,
      reservationsDrawer,
      openReservationsDrawer,
      closeReservationsDrawer,
      isRouletteOpen,
      openRoulette,
      closeRoulette,
      activeDetailItemId,
      openItemDetail,
      closeItemDetail,
      toggleFavorite,
      saveItem,
      updateItemStatus,
      deleteItem,
      saveCategory,
      deleteCategory,
      saveSiteConfig,
      createReservation,
      updateReservationStatus,
      updateReservation,
      deleteReservation,
      exportBackup,
      importBackup,
      resetAllDefaults,
    }),
    [
      isHydrated,
      categories,
      items,
      siteConfig,
      reservations,
      activeReservationCount,
      favorites,
      islandNotice,
      flashIsland,
      reservationsDrawer,
      openReservationsDrawer,
      closeReservationsDrawer,
      isRouletteOpen,
      openRoulette,
      closeRoulette,
      activeDetailItemId,
      openItemDetail,
      closeItemDetail,
      toggleFavorite,
      saveItem,
      updateItemStatus,
      deleteItem,
      saveCategory,
      deleteCategory,
      saveSiteConfig,
      createReservation,
      updateReservationStatus,
      updateReservation,
      deleteReservation,
      exportBackup,
      importBackup,
      resetAllDefaults,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp debe usarse dentro de AppProvider');
  }
  return ctx;
}
