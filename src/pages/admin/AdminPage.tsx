import { useState } from 'react';
import { AdminDashboard } from './AdminDashboard';
import { AdminLogin } from './AdminLogin';

const SESSION_KEY = 'cn_admin_session_v2';

export function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  const handleSuccess = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setAuthenticated(true);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
    setAuthenticated(false);
  };

  if (!authenticated) {
    return <AdminLogin onSuccess={handleSuccess} />;
  }

  return <AdminDashboard onLogout={handleLogout} />;
}
