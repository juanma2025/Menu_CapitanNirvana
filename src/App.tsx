import { MotionConfig } from 'framer-motion';
import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { NeonRockBackground } from './components/layout/NeonRockBackground';
import { ItemDetailSheet } from './components/menu/ItemDetailSheet';
import { RockRouletteModal } from './components/menu/RockRouletteModal';
import { ReservationsDrawer } from './components/reservations/ReservationsDrawer';
import { AppProvider } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { MenuPage } from './pages/MenuPage';

const AdminPage = lazy(() =>
  import('./pages/admin/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const ReservationsPage = lazy(() =>
  import('./pages/ReservationsPage').then((m) => ({ default: m.ReservationsPage }))
);

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="relative z-10 min-h-[60vh] flex items-center justify-center px-4">
      <div className="cn-card rounded-3xl px-6 py-4 text-xs font-bold text-zinc-300 tracking-wider uppercase">
        Cargando vista...
      </div>
    </div>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div className="cn-shell flex flex-col min-h-[100dvh]" data-theme="dark">
      <NeonRockBackground />
      <ScrollToTopOnRoute />
      <Navbar />

      <div className="flex-1">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/carta" element={<MenuPage />} />
            <Route path="/reservas" element={<ReservationsPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>

      {/* Footer is mandatory on / and /carta (also shown on /reservas, omitted on /admin workspace) */}
      {!isAdminRoute ? <Footer /> : null}

      {/* Global Apple Overlays */}
      <ReservationsDrawer />
      <ItemDetailSheet />
      <RockRouletteModal />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}
