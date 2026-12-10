const ADMIN_PIN_STORAGE_KEY = 'cn_admin_pin_v2';

export function getExpectedAdminPin(): string {
  try {
    const custom = localStorage.getItem(ADMIN_PIN_STORAGE_KEY);
    if (custom && custom.trim()) return custom.trim();
  } catch {
    // ignore storage access errors
  }
  const envPin = import.meta.env.VITE_ADMIN_PIN as string | undefined;
  return envPin?.trim() || '2006';
}

export function setCustomAdminPin(nextPin: string): void {
  try {
    localStorage.setItem(ADMIN_PIN_STORAGE_KEY, nextPin.trim());
  } catch {
    // ignore storage access errors
  }
}
