import { FeaturedBento } from '../components/landing/FeaturedBento';
import { LandingHero } from '../components/landing/LandingHero';
import { LunchAndVenueSection } from '../components/landing/LunchAndVenueSection';

export function LandingPage() {
  return (
    <main className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 pt-5 sm:pt-8 pb-12 space-y-12 sm:space-y-16">
      <LandingHero />
      <FeaturedBento />
      <LunchAndVenueSection />
    </main>
  );
}
