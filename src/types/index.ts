export type MenuWorld = 'comida' | 'bar' | 'heladeria';

export type MenuTag = 'new' | 'specialty' | 'promo' | 'spicy' | 'veggie';

export type AvailabilityStatus = 'available' | 'sold_out' | 'hidden';

export type CategoryIconKey =
  | 'guitar'
  | 'burger'
  | 'flame'
  | 'bolt'
  | 'chili'
  | 'plate'
  | 'star'
  | 'sun'
  | 'beer'
  | 'skull'
  | 'cocktail'
  | 'shot'
  | 'bottle'
  | 'wine'
  | 'ice'
  | 'drink';

export interface MenuCategory {
  id: string;
  name: string;
  subtitle: string;
  world: MenuWorld;
  ribbon: string;
  ribbon2: string;
  icon: CategoryIconKey;
  colHeaders: [string, string] | null;
  order: number;
}

export interface MenuVariant {
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  cat: string;
  name: string;
  price: number;
  customPriceLabel?: string;
  subcat?: string;
  tags: MenuTag[];
  badge?: string;
  stones?: boolean;
  chili?: boolean;
  acdc?: boolean;
  variantsLabel?: string;
  variants?: MenuVariant[];
  optionsLabel?: string;
  options?: string[];
  desc: string;
  imageUrl?: string;
  status?: AvailabilityStatus;
}

export type ReservationStatus =
  | 'pendiente'
  | 'confirmada'
  | 'en_mesa'
  | 'completada'
  | 'cancelada';

export type ReservationZone =
  | 'Zona Escenario'
  | 'Salón Principal'
  | 'Barra Rock'
  | 'Mesa VIP / Grupo';

export interface Reservation {
  code: string;
  date: string; // YYYY-MM-DD
  time: string;
  guests: number;
  zone: ReservationZone | string;
  occasion: string;
  name: string;
  phone: string;
  notes: string;
  status: ReservationStatus;
  createdAt: string;
  cancelledAt?: string;
}

export interface FeaturedHighlight {
  id: string;
  categoryId: string;
  eyebrowTag: string;
  tagTone: 'red' | 'amber' | 'teal' | 'gold' | 'rose';
  accentColor: string;
  priceLabel: string;
  title: string;
  description: string;
  imageUrl?: string;
}

export interface LunchConfig {
  scheduleBadge: string;
  title: string;
  description: string;
  dailySpecialNote: string;
  tiqueteraInfo: string;
}

export interface SiteConfig {
  brandName: string;
  slogan: string;
  established: string;
  address: string;
  localInfo: string;
  whatsapp: string;
  whatsappUrl: string;
  phone: string;
  instagram: string;
  instagramUrl: string;
  facebook: string;
  facebookUrl: string;
  mapsUrl: string;
  logoUrl: string;
  featuredHighlights: FeaturedHighlight[];
  lunch: LunchConfig;
}

export interface FullBackupPayload {
  version: number;
  exportedAt: string;
  categories: MenuCategory[];
  items: MenuItem[];
  siteConfig: SiteConfig;
  reservations: Reservation[];
}

export type MenuLayoutMode = 'carta' | 'cards';

export interface PublicAvailabilitySlot {
  date: string; // YYYY-MM-DD
  time: string;
  bookingsCount: number;
}

export interface TimeSlotGroup {
  id: 'almuerzo' | 'tarde' | 'noche';
  label: string;
  slots: string[];
}
