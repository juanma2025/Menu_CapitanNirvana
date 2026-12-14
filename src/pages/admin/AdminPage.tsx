import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../../context/useApp';
import { adminAuth } from '../../services/adminAuth';
import { AdminDashboard } from './AdminDashboard';
import { AdminLogin } from './AdminLogin';

export function AdminPage() {
  const { refreshAdminData, clearAdminData } = useApp();
  const [checking, setChecking] = useState(() => adminAuth.hasLocalToken());
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    if (!adminAuth.hasLocalToken()) return;

    let active = true;
    async function verify() {
      const ok = await adminAuth.verifySession();
      if (!active) return;
      if (ok) {
        await refreshAdminData();
        if (active) setAuthenticated(true);
      } else {
        setAuthenticated(false);
      }
      if (active) setChecking(false);
    }
    void verify();
    return () => {
      active = false;
    };
  }, [refreshAdminData]);

  const handleSuccess = useCallback(async () => {
    await refreshAdminData();
    setAuthenticated(true);
  }, [refreshAdminData]);

  const handleLogout = useCallback(async () => {
    await adminAuth.logout();
    await clearAdminData();
    setAuthenticated(false);
  }, [clearAdminData]);

  if (checking) {
    return (
      <main className="relative z-10 min-h-[70dvh] flex items-center justify-center px-4">
        <div className="cn-card rounded-3xl px-6 py-4 text-xs font-bold text-zinc-300 tracking-wider uppercase">
          Verificando sesión segura...
        </div>
      </main>
    );
  }

  if (!authenticated) {
    return <AdminLogin onSuccess={handleSuccess} />;
  }

  return <AdminDashboard onLogout={() => void handleLogout()} />;
}
