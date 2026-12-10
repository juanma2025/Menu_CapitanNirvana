import {
  Beer,
  CupSoda,
  Flame,
  GlassWater,
  IceCreamCone,
  Martini,
  Sandwich,
  Skull,
  Sparkles,
  Star,
  Sun,
  UtensilsCrossed,
  Wine,
  Zap,
} from 'lucide-react';
import type { CategoryIconKey } from '../../types';

export function CategoryIcon({
  icon,
  className = 'w-4 h-4',
}: {
  icon: CategoryIconKey;
  className?: string;
}) {
  switch (icon) {
    case 'guitar':
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z" />
        </svg>
      );
    case 'burger':
      return <Sandwich className={className} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'bolt':
      return <Zap className={className} aria-hidden="true" />;
    case 'chili':
      return <ChiliIcon className={className} />;
    case 'plate':
      return <UtensilsCrossed className={className} aria-hidden="true" />;
    case 'star':
      return <Star className={className} aria-hidden="true" />;
    case 'sun':
      return <Sun className={className} aria-hidden="true" />;
    case 'beer':
      return <Beer className={className} aria-hidden="true" />;
    case 'skull':
      return <Skull className={className} aria-hidden="true" />;
    case 'cocktail':
      return <Martini className={className} aria-hidden="true" />;
    case 'shot':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'bottle':
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 2h4v4l3 4v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10l3-4V2z" />
          <path d="M7 14h10" />
        </svg>
      );
    case 'wine':
      return <Wine className={className} aria-hidden="true" />;
    case 'ice':
      return <IceCreamCone className={className} aria-hidden="true" />;
    case 'drink':
      return <CupSoda className={className} aria-hidden="true" />;
    default:
      return <GlassWater className={className} aria-hidden="true" />;
  }
}

/** Authentic Rolling Stones tongue silhouette icon for "Stones" dishes */
export function StonesTongueIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={`inline-block align-text-bottom ${className}`}
      viewBox="0 0 24 24"
      aria-label="Salsa Stones"
      role="img"
    >
      <path
        d="M3 10.5C5.5 7.4 8.5 6 12 6s6.5 1.4 9 4.5c-2.5 2.4-5.5 3.7-9 3.7s-6.5-1.3-9-3.7z"
        fill="#ef4444"
      />
      <path
        d="M8.4 11.9c0 4.3 1.6 7.8 3.6 7.8s3.6-3.5 3.6-7.8H8.4z"
        fill="#fb7185"
        stroke="#991b1b"
        strokeWidth="1.1"
      />
      <line x1="12" y1="12" x2="12" y2="17.6" stroke="#991b1b" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/** Crisp vector chili pepper icon for spicy/picante items */
export function ChiliIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={`inline-block align-text-bottom ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-label="Picante"
      role="img"
    >
      <path
        d="M17.2 6.2c-.9-.9-2.7-.8-3.8.3-2.6 2.6-3.1 7.6-8.4 10.5 4.2 3.9 11.7 1.9 13.8-4.7.9-2.8.1-4.8-1.6-6.1z"
        fill="#ef4444"
        stroke="#fca5a5"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M16.8 6c.4-1.5 1.5-2.6 3-3" stroke="#4ade80" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Electric bolt icon for Soda AC/DC */
export function AcdcBoltIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={`inline-block align-text-bottom ${className}`}
      viewBox="0 0 24 24"
      fill="#facc15"
      aria-hidden="true"
    >
      <path d="M13.5 2L4 13.5h7l-1.5 8.5L20 10.5h-7L13.5 2z" />
    </svg>
  );
}

/** Official Brand SVG Icons for Footer Social Capsules */
export function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export function FacebookIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
    </svg>
  );
}

export function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.03 2C6.51 2 2.04 6.47 2.04 11.99c0 1.76.46 3.48 1.33 5L2 22l5.15-1.35a9.95 9.95 0 0 0 4.88 1.25h.01c5.52 0 10-4.48 10-9.99A9.96 9.96 0 0 0 12.03 2zm5.82 14.12c-.25.7-1.44 1.34-1.99 1.42-.51.08-1.16.11-1.87-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.94-4.32-5.09-4.52-.15-.2-1.21-1.61-1.21-3.08 0-1.46.77-2.18 1.04-2.48.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.65-.07.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.07.12.07.72-.18 1.42z" />
    </svg>
  );
}
