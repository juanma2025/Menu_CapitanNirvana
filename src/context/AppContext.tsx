import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { CATEGORIES_SEED } from '../data/categoriesSeed';
import { MENU_ITEMS_SEED } from '../data/menuSeed';
import { SITE_CONFIG_SEED } from '../data/siteConfigSeed';
import { adminAuth } from '../services/adminAuth';
import { backupService } from '../services/backupService';
import { menuRepository } from '../services/menuRepository';
import {
  reservationsRepository,
  type CreateReservationInput,
} from '../services/reservationsRepository';
import type {
  AvailabilityStatus,
  MenuCategory,
  MenuItem,
  PublicAvailabilitySlot,
  Reservation,
  ReservationStatus,
  SiteConfig,
} from '../types';
import { addDays, toYMD } from '../utils/formatters';
import {
  AppContext,
  type AppContextValue,
  type IslandNotice,
  type ReservationsDrawerState,
} from './useApp';

function getAvailabilityDateRange(): { fromDate: string; toDate: string } {
  const today = new Date();
  return {
    fromDate: toYMD(today),
    toDate: toYMD(addDays(today, 90)),
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [categories, setCategories] = useState<MenuCategory[]>(CATEGORIES_SEED);
  const [items, setItems] = useState<MenuItem[]>(MENU_ITEMS_SEED);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(SITE_CONFIG_SEED);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [publicAvailability, setPublicAvailability] = useState<PublicAvailabilitySlot[]>([]);
  const [adminReservations, setAdminReservations] = useState<Reservation[]>([]);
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

  const refreshAvailability = useCallback(async () => {
    const { fromDate, toDate } = getAvailabilityDateRange();
    const slots = await reservationsRepository.getPublicAvailability(fromDate, toDate);
    setPublicAvailability(slots);
  }, []);

  // Hydrate asynchronously from Supabase repositories
  useEffect(() => {
    let active = true;
    async function hydrate() {
      const { fromDate, toDate } = getAvailabilityDateRange();
      const [cats, menuItems, config, guestRes, avail, favs] = await Promise.all([
        menuRepository.getCategories(),
        menuRepository.getItems(),
        menuRepository.getSiteConfig(),
        reservationsRepository.getGuestReservations(),
        reservationsRepository.getPublicAvailability(fromDate, toDate),
        menuRepository.getFavorites(),
      ]);
      if (!active) return;
      setCategories(cats);
      setItems(menuItems);
      setSiteConfig(config);
      setReservations(guestRes);
      setPublicAvailability(avail);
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
      void refreshAvailability();
    },
    [refreshAvailability]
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

  const refreshAdminData = useCallback(async () => {
    const [cats, allItems, config, allRes] = await Promise.all([
      menuRepository.getCategories(),
      menuRepository.getItems(),
      menuRepository.getSiteConfig(),
      reservationsRepository.getAllAdmin(),
    ]);
    setCategories(cats);
    setItems(allItems);
    setSiteConfig(config);
    setAdminReservations(allRes);
    await refreshAvailability();
  }, [refreshAvailability]);

  const clearAdminData = useCallback(async () => {
    setAdminReservations([]);
    const [publicItems, guestRes] = await Promise.all([
      menuRepository.getItems(),
      reservationsRepository.getGuestReservations(),
    ]);
    setItems(publicItems);
    setReservations(guestRes);
  }, []);

  // Admin Menu CRUD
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

  // Guest Reservation Actions
  const createReservation = useCallback(
    async (input: CreateReservationInput) => {
      const { reservation } = await reservationsRepository.createGuest(input);
      const guestList = await reservationsRepository.getGuestReservations();
      setReservations(guestList);
      if (adminAuth.hasLocalToken()) {
        const allAdmin = await reservationsRepository.getAllAdmin();
        setAdminReservations(allAdmin);
      }
      await refreshAvailability();
      flashIsland(`Reserva ${reservation.code} · ${reservation.time}`, 'CONFIRMADA');
      return reservation;
    },
    [flashIsland, refreshAvailability]
  );

  const guestCancelReservation = useCallback(
    async (code: string, phone: string) => {
      await reservationsRepository.guestCancel(code, phone);
      const guestList = await reservationsRepository.getGuestReservations();
      setReservations(guestList);
      if (adminAuth.hasLocalToken()) {
        setAdminReservations(await reservationsRepository.getAllAdmin());
      }
      await refreshAvailability();
      flashIsland(`Reserva ${code} cancelada · 20s para reactivar`, 'CANCELADA');
    },
    [flashIsland, refreshAvailability]
  );

  const guestReactivateReservation = useCallback(
    async (code: string, phone: string) => {
      await reservationsRepository.guestReactivate(code, phone);
      const guestList = await reservationsRepository.getGuestReservations();
      setReservations(guestList);
      if (adminAuth.hasLocalToken()) {
        setAdminReservations(await reservationsRepository.getAllAdmin());
      }
      await refreshAvailability();
      flashIsland(`Reserva ${code} reactivada`, 'CONFIRMADA');
    },
    [flashIsland, refreshAvailability]
  );

  const lookupGuestReservation = useCallback(
    async (code: string, phoneLast4: string) => {
      const found = await reservationsRepository.lookupGuestReservation(code, phoneLast4);
      if (found) {
        const guestList = await reservationsRepository.getGuestReservations();
        setReservations(guestList);
      }
      return found;
    },
    []
  );

  // Admin Reservations CRUD
  const createAdminReservation = useCallback(
    async (input: CreateReservationInput) => {
      const { reservation, all } = await reservationsRepository.createAdmin(input);
      setAdminReservations(all);
      await refreshAvailability();
      flashIsland(`Reserva ${reservation.code} registrada`, 'ADMIN');
      return reservation;
    },
    [flashIsland, refreshAvailability]
  );

  const updateReservationStatusAdmin = useCallback(
    async (code: string, status: ReservationStatus) => {
      const next = await reservationsRepository.updateStatusAdmin(code, status);
      setAdminReservations(next);
      const guestList = await reservationsRepository.getGuestReservations();
      setReservations(guestList);
      await refreshAvailability();
      flashIsland(`Reserva ${code} actualizada`, status.toUpperCase());
    },
    [flashIsland, refreshAvailability]
  );

  const deleteReservationAdmin = useCallback(
    async (code: string) => {
      const next = await reservationsRepository.deleteReservationAdmin(code);
      setAdminReservations(next);
      const guestList = await reservationsRepository.getGuestReservations();
      setReservations(guestList);
      await refreshAvailability();
      flashIsland(`Reserva ${code} eliminada`, 'ADMIN');
    },
    [flashIsland, refreshAvailability]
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
      setAdminReservations(restored.reservations);
      await refreshAvailability();
      flashIsland('Respaldo JSON restaurado', 'BACKUP');
    },
    [flashIsland, refreshAvailability]
  );

  const resetAllDefaults = useCallback(async () => {
    const menuRes = await menuRepository.resetMenuDefaults();
    setCategories(menuRes.categories);
    setItems(menuRes.items);
    setSiteConfig(menuRes.siteConfig);
    flashIsland('Carta de fábrica restaurada', 'RESET');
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
      publicAvailability,
      adminReservations,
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
      refreshAdminData,
      clearAdminData,
      saveItem,
      updateItemStatus,
      deleteItem,
      saveCategory,
      deleteCategory,
      saveSiteConfig,
      createReservation,
      guestCancelReservation,
      guestReactivateReservation,
      lookupGuestReservation,
      createAdminReservation,
      updateReservationStatusAdmin,
      deleteReservationAdmin,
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
      publicAvailability,
      adminReservations,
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
      refreshAdminData,
      clearAdminData,
      saveItem,
      updateItemStatus,
      deleteItem,
      saveCategory,
      deleteCategory,
      saveSiteConfig,
      createReservation,
      guestCancelReservation,
      guestReactivateReservation,
      lookupGuestReservation,
      createAdminReservation,
      updateReservationStatusAdmin,
      deleteReservationAdmin,
      exportBackup,
      importBackup,
      resetAllDefaults,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
