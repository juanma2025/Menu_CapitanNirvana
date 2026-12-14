import { createContext, useContext } from 'react';
import type { CreateReservationInput } from '../services/reservationsRepository';
import type {
  AvailabilityStatus,
  FullBackupPayload,
  MenuCategory,
  MenuItem,
  PublicAvailabilitySlot,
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

  /** Guest's own device reservations (never exposes other users' PII) */
  reservations: Reservation[];
  activeReservationCount: number;
  /** Anonymized date/time occupancy counts from Supabase RPC */
  publicAvailability: PublicAvailabilitySlot[];

  /** Full restaurant reservations agenda (populated ONLY when admin RLS session is active) */
  adminReservations: Reservation[];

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

  // Actions: Admin Session Sync
  refreshAdminData: () => Promise<void>;
  clearAdminData: () => Promise<void>;

  // Actions: Menu CRUD (RLS protected)
  saveItem: (item: MenuItem) => Promise<void>;
  updateItemStatus: (itemId: string, status: AvailabilityStatus) => Promise<void>;
  deleteItem: (itemId: string) => Promise<void>;
  saveCategory: (category: MenuCategory) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  saveSiteConfig: (config: SiteConfig) => Promise<void>;

  // Actions: Guest Reservations (RPC protected)
  createReservation: (input: CreateReservationInput) => Promise<Reservation>;
  guestCancelReservation: (code: string, phone: string) => Promise<void>;
  guestReactivateReservation: (code: string, phone: string) => Promise<void>;
  lookupGuestReservation: (code: string, phoneLast4: string) => Promise<Reservation | null>;

  // Actions: Admin Reservations CRUD (RLS protected)
  createAdminReservation: (input: CreateReservationInput) => Promise<Reservation>;
  updateReservationStatusAdmin: (code: string, status: ReservationStatus) => Promise<void>;
  deleteReservationAdmin: (code: string) => Promise<void>;

  // Backup / Restore (Admin RLS protected)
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
