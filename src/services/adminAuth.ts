import {
  getPublicSupabase,
  getStoredAdminToken,
  getSupabaseClient,
  isSupabaseConfigured,
  resetAdminSupabaseClient,
  setStoredAdminToken,
} from '../lib/supabaseClient';

const FINGERPRINT_KEY = 'cn_client_fp_v1';

function getClientFingerprint(): string {
  try {
    let fp = localStorage.getItem(FINGERPRINT_KEY);
    if (!fp) {
      fp = `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(FINGERPRINT_KEY, fp);
    }
    return fp;
  } catch {
    return 'web';
  }
}

interface AdminLoginRpcResponse {
  ok: boolean;
  token?: string;
  expires_at?: string;
  error?: string;
}

interface AdminChangeCodeRpcResponse {
  ok: boolean;
  error?: string;
}

export const adminAuth = {
  hasLocalToken(): boolean {
    return Boolean(getStoredAdminToken());
  },

  async login(code: string): Promise<{ ok: boolean; error?: string }> {
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        error: 'La conexión con Supabase no está configurada en este entorno.',
      };
    }

    const trimmed = code.trim();
    if (!trimmed) {
      return { ok: false, error: 'Ingresa el código de acceso.' };
    }

    const supabase = getPublicSupabase();
    const { data, error } = await supabase.rpc('admin_login', {
      p_code: trimmed,
      p_fingerprint: getClientFingerprint(),
    });

    if (error) {
      return {
        ok: false,
        error: 'No se pudo verificar el acceso con el servidor. Intenta de nuevo.',
      };
    }

    const result = data as AdminLoginRpcResponse | null;
    if (!result?.ok || !result.token) {
      return {
        ok: false,
        error: result?.error || 'Código de acceso incorrecto.',
      };
    }

    setStoredAdminToken(result.token);
    resetAdminSupabaseClient();
    return { ok: true };
  },

  async verifySession(): Promise<boolean> {
    if (!isSupabaseConfigured() || !getStoredAdminToken()) {
      return false;
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc('admin_verify_session');
    if (error || data !== true) {
      setStoredAdminToken(null);
      resetAdminSupabaseClient();
      return false;
    }
    return true;
  },

  async logout(): Promise<void> {
    try {
      if (isSupabaseConfigured() && getStoredAdminToken()) {
        const supabase = getSupabaseClient();
        await supabase.rpc('admin_logout');
      }
    } finally {
      setStoredAdminToken(null);
      resetAdminSupabaseClient();
    }
  },

  async changeAccessCode(
    currentCode: string,
    newCode: string
  ): Promise<{ ok: boolean; error?: string }> {
    if (!isSupabaseConfigured() || !getStoredAdminToken()) {
      return { ok: false, error: 'Sesión de administrador no activa.' };
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc('admin_change_code', {
      p_current_code: currentCode.trim(),
      p_new_code: newCode.trim(),
    });

    if (error) {
      return { ok: false, error: 'No se pudo actualizar el código de acceso.' };
    }

    const result = data as AdminChangeCodeRpcResponse | null;
    if (!result?.ok) {
      return {
        ok: false,
        error: result?.error || 'No se pudo actualizar el código de acceso.',
      };
    }

    return { ok: true };
  },
};
