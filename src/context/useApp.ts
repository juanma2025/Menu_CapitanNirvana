import { createContext, useContext } from 'react';
import type { CreateReservationInput } from '../services/reservationsRepository';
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

export interface AppContextValue {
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

/**
 * Isolated Context + hook module with zero runtime seed/service imports,
 * preserving the Context object identity across Vite HMR Fast Refresh updates.
 */
export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp debe usarse dentro de AppProvider');
  }
  return ctx;
}
