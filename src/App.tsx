import { AnimatePresence, MotionConfig } from 'framer-motion';
import { lazy, Suspense, useCallback } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppleRouteScene } from './components/layout/ApplePageTransition';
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
  const location = useLocation();

  const handleExitComplete = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="cn-shell flex flex-col min-h-[100dvh]" data-theme="dark">
      <NeonRockBackground />
      <Navbar />

      <div className="flex-1 flex flex-col">
        <AnimatePresence mode="wait" onExitComplete={handleExitComplete}>
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <AppleRouteScene variant="landing" className="flex-1 flex flex-col">
                  <div className="flex-1">
                    <LandingPage />
                  </div>
                  <Footer />
                </AppleRouteScene>
              }
            />
            <Route
              path="/carta"
              element={
                <AppleRouteScene variant="menu" className="flex-1 flex flex-col">
                  <div className="flex-1">
                    <MenuPage />
                  </div>
                  <Footer />
                </AppleRouteScene>
              }
            />
            <Route
              path="/reservas"
              element={
                <AppleRouteScene variant="default" className="flex-1 flex flex-col">
                  <div className="flex-1">
                    <Suspense fallback={<RouteFallback />}>
                      <ReservationsPage />
                    </Suspense>
                  </div>
                  <Footer />
                </AppleRouteScene>
              }
            />
            <Route
              path="/admin"
              element={
                <AppleRouteScene variant="default" className="flex-1 flex flex-col">
                  <div className="flex-1">
                    <Suspense fallback={<RouteFallback />}>
                      <AdminPage />
                    </Suspense>
                  </div>
                </AppleRouteScene>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </div>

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
